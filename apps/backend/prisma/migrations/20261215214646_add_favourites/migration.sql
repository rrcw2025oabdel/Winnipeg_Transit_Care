-- CreateTable
CREATE TABLE "Favourite" (
    "id" INTEGER NOT NULL,
    "userId" TEXT NOT NULL,
    "routeId" INTEGER NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP
);

-- CreateIndex
CREATE UNIQUE INDEX "Favourite_userId_routeId_key" ON "Favourite"("userId", "routeId");
