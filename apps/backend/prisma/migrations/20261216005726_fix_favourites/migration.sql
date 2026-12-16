-- AlterTable
CREATE SEQUENCE favourite_id_seq;
ALTER TABLE "Favourite" ALTER COLUMN "id" SET DEFAULT nextval('favourite_id_seq'),
ADD CONSTRAINT "Favourite_pkey" PRIMARY KEY ("id");
ALTER SEQUENCE favourite_id_seq OWNED BY "Favourite"."id";
