-- CreateEnum
CREATE TYPE "ApplicationStatus" AS ENUM ('SUBMITTED', 'IN_REVIEW', 'ASSIGNED');

-- CreateTable
CREATE TABLE "ProjectSeminar" (
    "id" TEXT NOT NULL,
    "number" TEXT NOT NULL,
    "title" TEXT NOT NULL,
    "professor" TEXT NOT NULL,
    "capacity" INTEGER NOT NULL,

    CONSTRAINT "ProjectSeminar_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Application" (
    "id" TEXT NOT NULL,
    "sNumber" TEXT NOT NULL,
    "firstChoiceId" TEXT NOT NULL,
    "secondChoiceId" TEXT NOT NULL,
    "thirdChoiceId" TEXT NOT NULL,
    "motivationLetter" TEXT NOT NULL,
    "status" "ApplicationStatus" NOT NULL DEFAULT 'SUBMITTED',
    "submittedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "Application_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Assignment" (
    "sNumber" TEXT NOT NULL,
    "projectSeminarId" TEXT NOT NULL,

    CONSTRAINT "Assignment_pkey" PRIMARY KEY ("sNumber")
);

-- CreateIndex
CREATE UNIQUE INDEX "ProjectSeminar_number_key" ON "ProjectSeminar"("number");

-- CreateIndex
CREATE UNIQUE INDEX "Application_sNumber_key" ON "Application"("sNumber");

-- AddForeignKey
ALTER TABLE "Application" ADD CONSTRAINT "Application_firstChoiceId_fkey" FOREIGN KEY ("firstChoiceId") REFERENCES "ProjectSeminar"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Application" ADD CONSTRAINT "Application_secondChoiceId_fkey" FOREIGN KEY ("secondChoiceId") REFERENCES "ProjectSeminar"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Application" ADD CONSTRAINT "Application_thirdChoiceId_fkey" FOREIGN KEY ("thirdChoiceId") REFERENCES "ProjectSeminar"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Assignment" ADD CONSTRAINT "Assignment_projectSeminarId_fkey" FOREIGN KEY ("projectSeminarId") REFERENCES "ProjectSeminar"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
