import { Request, Response } from 'express';
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

export const createIncident = async (req: Request, res: Response) => {
  try {
    const {
      description,
      severity,
      incidentDate,
      location,
      coordinates,
      injuryType,
      bodyPart,
      isIncidentLog,
      photos,
      voiceRecording,
      voiceTranscript,
      estimatedSavings,
      riskLevel,
      reporterName,
      affectedParty,

    } = req.body;

    // Validate required fields
    if (!affectedParty || !affectedParty.trim()) {
      return res.status(400).json({ error: 'Affected party is required' });
    }

    if (!incidentDate) {
      return res.status(400).json({ error: 'Incident date is required' });
    }

    // Get user ID from authenticated request (optional for anonymous reporting)
    const userId = (req as any).userId;
    let user = null;
    let companyId = null;
    let departmentId = null;

    // If user is logged in, get their info
    if (userId) {
      user = await prisma.user.findUnique({
        where: { id: userId },
        include: { company: true, department: true }
      });

      if (user) {
        companyId = user.companyId;
        departmentId = user.departmentId;
      }
    }

    // Determine if this is a self-report or supervisor report
    const isSupervisorReportValue = user?.role === 'SUPERVISOR' || false;
    
    // Determine if this is a self-report by comparing reporter with affected party
    let isSelfReportValue = false;
    
    // Check if reporterName matches affectedParty (from LLM or user input)
    if (reporterName && affectedParty) {
      const reporterNameLower = reporterName.toLowerCase().trim();
      const affectedPartyLower = affectedParty.toLowerCase().trim();
      isSelfReportValue = reporterNameLower === affectedPartyLower;
    }
    // Fallback: if user is logged in, check if their name matches affected party
    else if (userId && user) {
      const reporterFullName = `${user.firstName} ${user.lastName}`.toLowerCase().trim();
      const affectedPartyLower = affectedParty.toLowerCase().trim();
      isSelfReportValue = reporterFullName === affectedPartyLower;
    }
    
    // Supervisor reports are automatically validated
    const incidentStatus = isSupervisorReportValue ? 'VALIDATED' : 'REPORTED';
    const validatedAt = isSupervisorReportValue ? new Date() : null;

    // Calculate isAnonymous based on whether reporterName is provided
    const isAnonymousValue = !reporterName || reporterName.trim() === '';
    
    // Calculate time to report in hours
    const incidentDateTime = new Date(incidentDate);
    const reportDateTime = new Date();
    const timeDiffMs = reportDateTime.getTime() - incidentDateTime.getTime();
    const timeToReportHours = Math.round(timeDiffMs / (1000 * 60 * 60)); // Convert to hours
    
    // Create the incident
    const incident = await prisma.incident.create({
      data: {
        description,
        severity,
        status: incidentStatus,
        incidentDate: new Date(incidentDate),
        location,
        coordinates,
        injuryType,
        bodyPart,
        isIncidentLog,
        isSelfReport: isSelfReportValue,
        isSupervisorReport: isSupervisorReportValue,
        photos: photos ? JSON.stringify(photos) : null,
        voiceRecording: voiceRecording ? JSON.stringify(voiceRecording) : null,
        aiTriageResult: {
          transcript: voiceTranscript || null,
          riskLevel: riskLevel || null,
          estimatedSavings: estimatedSavings || null
        },
        estimatedSavings: estimatedSavings || 0,
        reportedById: userId || null, // null for anonymous reports
        companyId: companyId || null,
        departmentId: departmentId || null,
        reporterName: reporterName || null,
        affectedParty: affectedParty.trim(),
        timeToReport: timeToReportHours,
        reportedAt: new Date(), // Explicitly set the report time to current time
        validatedAt: validatedAt
      },
      include: {
        reportedBy: {
          select: {
            firstName: true,
            lastName: true,
            email: true
          }
        },
        company: {
          select: {
            name: true
          }
        },
        department: {
          select: {
            name: true
          }
        }
      }
    });

    res.status(201).json({
      message: 'Incident created successfully',
      incident
    });
  } catch (error) {
    console.error('Error creating incident:', error);
    res.status(500).json({ error: 'Failed to create incident' });
  }
};

export const getIncidents = async (req: Request, res: Response) => {
  try {
    // Get user ID if available (optional for anonymous access)
    const userId = (req as any).userId;
    console.log('Getting incidents for user:', userId || 'anonymous');
    
    const incidents = await prisma.incident.findMany({
      include: {
        reportedBy: {
          select: {
            firstName: true,
            lastName: true,
            email: true
          }
        },
        company: {
          select: {
            name: true
          }
        },
        department: {
          select: {
            name: true
          }
        }
      },
      orderBy: {
        incidentDate: 'desc'
      }
    });

    res.json(incidents);
  } catch (error) {
    console.error('Error fetching incidents:', error);
    res.status(500).json({ error: 'Failed to fetch incidents' });
  }
};

export const getIncidentById = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    
    const incident = await prisma.incident.findUnique({
      where: { id },
      include: {
        reportedBy: {
          select: {
            firstName: true,
            lastName: true,
            email: true
          }
        },
        company: {
          select: {
            name: true
          }
        },
        department: {
          select: {
            name: true
          }
        }
      }
    });

    if (!incident) {
      return res.status(404).json({ error: 'Incident not found' });
    }

    res.json(incident);
  } catch (error) {
    console.error('Error fetching incident:', error);
    res.status(500).json({ error: 'Failed to fetch incident' });
  }
};

export const deleteIncident = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    
    const incident = await prisma.incident.findUnique({
      where: { id }
    });

    if (!incident) {
      return res.status(404).json({ error: 'Incident not found' });
    }

    await prisma.incident.delete({
      where: { id }
    });

    res.json({ message: 'Incident deleted successfully' });
  } catch (error) {
    console.error('Error deleting incident:', error);
    res.status(500).json({ error: 'Failed to delete incident' });
  }
}; 