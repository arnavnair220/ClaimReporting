/*
  Warnings:

  - You are about to drop the column `isAnonymous` on the `incidents` table. All the data in the column will be lost.
  - You are about to drop the column `title` on the `incidents` table. All the data in the column will be lost.

*/
-- RedefineTables
PRAGMA defer_foreign_keys=ON;
PRAGMA foreign_keys=OFF;
CREATE TABLE "new_incidents" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "description" TEXT NOT NULL,
    "severity" TEXT NOT NULL DEFAULT 'LOW',
    "status" TEXT NOT NULL DEFAULT 'REPORTED',
    "reportedById" TEXT,
    "supervisedById" TEXT,
    "companyId" TEXT,
    "departmentId" TEXT,
    "reporterName" TEXT,
    "affectedParty" TEXT NOT NULL DEFAULT 'Unknown',
    "location" TEXT,
    "coordinates" TEXT,
    "injuryType" TEXT,
    "bodyPart" TEXT,
    "incidentDate" DATETIME NOT NULL,
    "reportedAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "validatedAt" DATETIME,
    "isIncidentLog" BOOLEAN NOT NULL DEFAULT false,
    "isSelfReport" BOOLEAN NOT NULL DEFAULT false,
    "isSupervisorReport" BOOLEAN NOT NULL DEFAULT false,
    "photos" TEXT,
    "voiceRecording" TEXT,
    "aiTriageResult" JSONB,
    "riskScore" REAL,
    "estimatedSavings" REAL,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME NOT NULL,
    CONSTRAINT "incidents_reportedById_fkey" FOREIGN KEY ("reportedById") REFERENCES "users" ("id") ON DELETE SET NULL ON UPDATE CASCADE,
    CONSTRAINT "incidents_supervisedById_fkey" FOREIGN KEY ("supervisedById") REFERENCES "users" ("id") ON DELETE SET NULL ON UPDATE CASCADE,
    CONSTRAINT "incidents_companyId_fkey" FOREIGN KEY ("companyId") REFERENCES "companies" ("id") ON DELETE SET NULL ON UPDATE CASCADE,
    CONSTRAINT "incidents_departmentId_fkey" FOREIGN KEY ("departmentId") REFERENCES "departments" ("id") ON DELETE SET NULL ON UPDATE CASCADE
);
INSERT INTO "new_incidents" ("affectedParty", "aiTriageResult", "bodyPart", "companyId", "coordinates", "createdAt", "departmentId", "description", "estimatedSavings", "id", "incidentDate", "injuryType", "isIncidentLog", "isSelfReport", "isSupervisorReport", "location", "photos", "reportedAt", "reportedById", "reporterName", "riskScore", "severity", "status", "supervisedById", "updatedAt", "validatedAt", "voiceRecording") SELECT "affectedParty", "aiTriageResult", "bodyPart", "companyId", "coordinates", "createdAt", "departmentId", "description", "estimatedSavings", "id", "incidentDate", "injuryType", "isIncidentLog", "isSelfReport", "isSupervisorReport", "location", "photos", "reportedAt", "reportedById", "reporterName", "riskScore", "severity", "status", "supervisedById", "updatedAt", "validatedAt", "voiceRecording" FROM "incidents";
DROP TABLE "incidents";
ALTER TABLE "new_incidents" RENAME TO "incidents";
PRAGMA foreign_keys=ON;
PRAGMA defer_foreign_keys=OFF;
