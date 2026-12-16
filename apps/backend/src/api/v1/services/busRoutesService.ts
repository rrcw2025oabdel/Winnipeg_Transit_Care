import prisma from "../../../config/prisma";
import type {
    BusRoute as BusRouteModel,
    BusStop as BusStopModel,
    Prisma,
} from "@prisma/client";
import type { BusRoute } from "../types/busRoute";

type RouteRow = BusRouteModel & {
    stops: BusStopModel[];
};

export type BusRouteInput = {
    routeNumber: string;
    routeName: string;
    description: string;
    weekday: string;
    weekend: string;
    time: string;
    busNumber?: number | null;
    neighbourhood?: string | null;
    stops?: { busStopNumber: number }[];
};

function toFrontEnd(row: RouteRow): BusRoute {
    return {
        id: row.id,
        routeNumber: row.routeNumber,
        routeName: row.routeName,
        description: row.description,
        stops: row.stops.map((s) => ({
            id: s.id,
            busStopNumber: s.busStopNumber,
        })),
        schedule: {
            weekday: row.weekday,
            weekend: row.weekend,
            time: row.time,
        },
        busNumber: row.busNumber ?? 0,
        neighbourhood: row.neighbourhood ?? "",
    };
}

const routeInclude: Prisma.BusRouteInclude = {
    stops: { orderBy: { id: "asc" } },
};

export const busRouteService = {
    async getAll(): Promise<BusRoute[]> {
        const rows = await prisma.busRoute.findMany({
            include: {
                stops: { orderBy: { id: "asc" } },
            },
            orderBy: { id: "asc" },
        });

        return rows.map(toFrontEnd);
    },

    async getById(id: number): Promise<BusRoute | null> {
        const row = await prisma.busRoute.findUnique({
            where: { id },
            include: {
                stops: { orderBy: { id: "asc" } },
            },
        });

        return row ? toFrontEnd(row) : null;
    },

    async create(data: BusRouteInput): Promise<BusRoute> {
        const row = await prisma.busRoute.create({
            data: {
                routeNumber: data.routeNumber,
                routeName: data.routeName,
                description: data.description,
                weekday: data.weekday,
                weekend: data.weekend,
                time: data.time,
                busNumber: data.busNumber ?? null,
                neighbourhood: data.neighbourhood ?? null,
                stops: {
                    create: data.stops?.map((s) => ({
                        busStopNumber: s.busStopNumber,
                    })),
                },
            },
            include: routeInclude,
        });

        return toFrontEnd(row);
    },

    async update(id: number, data: Partial<BusRouteInput>): Promise<BusRoute | null> {
        const existingRoute = await prisma.busRoute.findUnique({
            where: { id },
            include: routeInclude,
        });

        if (!existingRoute) {
            return null;
        }

        const updatedRoute = await prisma.busRoute.update({
            where: { id },
            data: {
                routeNumber: data.routeNumber ?? existingRoute.routeNumber,
                routeName: data.routeName ?? existingRoute.routeName,
                description: data.description ?? existingRoute.description,
                weekday: data.weekday ?? existingRoute.weekday,
                weekend: data.weekend ?? existingRoute.weekend,
                time: data.time ?? existingRoute.time,
                busNumber: data.busNumber === undefined ? existingRoute.busNumber : data.busNumber,
                neighbourhood: data.neighbourhood === undefined ? existingRoute.neighbourhood : data.neighbourhood,
                stops: data.stops === undefined ? undefined : {
                    deleteMany: {},
                    create: data.stops.map((stop) => ({ busStopNumber: stop.busStopNumber })),
                },
            },
            include: routeInclude,
        });

        return toFrontEnd(updatedRoute);
    },

    async delete(id: number): Promise<"deleted" | "notFound" | "hasComplaints"> {
        // Keep historical complaints intact and remove child records atomically.
        return prisma.$transaction(async (tx) => {
            const route = await tx.busRoute.findUnique({ where: { id } });
            if (!route) return "notFound";

            const complaintCount = await tx.complaint.count({ where: { routeId: id } });
            if (complaintCount > 0) return "hasComplaints";

            await tx.busStop.deleteMany({ where: { routeId: id } });
            await tx.favourite.deleteMany({ where: { routeId: id } });
            await tx.busRoute.delete({ where: { id } });

            return "deleted";
        });
    },
}
