/*
  Warnings:

  - A unique constraint covering the columns `[doctorId,date]` on the table `Appointment` will be added. If there are existing duplicate values, this will fail.

*/
-- CreateIndex
CREATE INDEX `Appointment_patientId_date_idx` ON `Appointment`(`patientId`, `date`);

-- CreateIndex
CREATE UNIQUE INDEX `Appointment_doctorId_date_key` ON `Appointment`(`doctorId`, `date`);

-- AddForeignKey
ALTER TABLE `Appointment` ADD CONSTRAINT `Appointment_patientId_fkey` FOREIGN KEY (`patientId`) REFERENCES `Patient`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `Appointment` ADD CONSTRAINT `Appointment_doctorId_fkey` FOREIGN KEY (`doctorId`) REFERENCES `Doctor`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;
