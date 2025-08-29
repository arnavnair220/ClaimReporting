import express from 'express';
import { authenticateToken, optionalAuthenticateToken } from '../middleware/auth';
import { createIncident, getIncidents, getIncidentById, deleteIncident } from '../controllers/incidentController';

const router = express.Router();

// Create a new incident (allows both authenticated and anonymous reporting)
router.post('/', optionalAuthenticateToken, createIncident);

// Get all incidents (allows both authenticated and anonymous viewing)
router.get('/', optionalAuthenticateToken, getIncidents);

// Get incident by ID (allows both authenticated and anonymous viewing)  
router.get('/:id', optionalAuthenticateToken, getIncidentById);

// Delete incident by ID (optional authentication)
router.delete('/:id', optionalAuthenticateToken, deleteIncident);

export default router;