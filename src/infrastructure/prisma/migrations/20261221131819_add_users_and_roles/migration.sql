-- CreateEnum
CREATE TYPE "Role" AS ENUM ('STUDENT', 'PROFESSOR', 'ADMINISTRATION');

-- AlterTable
ALTER TABLE "ProjectSeminar" ADD COLUMN     "professorUserId" TEXT;

-- CreateTable
CREATE TABLE "User" (
    "id" TEXT NOT NULL,
    "loginName" TEXT NOT NULL,
    "displayName" TEXT NOT NULL,
    "role" "Role" NOT NULL,
    "eligible" BOOLEAN NOT NULL DEFAULT false,

    CONSTRAINT "User_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "User_loginName_key" ON "User"("loginName");

-- AddForeignKey
ALTER TABLE "ProjectSeminar" ADD CONSTRAINT "ProjectSeminar_professorUserId_fkey" FOREIGN KEY ("professorUserId") REFERENCES "User"("id") ON DELETE SET NULL ON UPDATE CASCADE;
