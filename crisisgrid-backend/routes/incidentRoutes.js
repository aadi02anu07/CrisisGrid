const express = require("express");
const router  = express.Router();

const {
  getAllIncidents,
  getIncidentById,
  createIncident,
  updateIncident,
  getNearbyIncidents,
} = require("../controllers/incidentController");

// Specific routes before parameterized ones to prevent shadowing
router.get("/nearby", getNearbyIncidents);

router.route("/")
  .get(getAllIncidents)
  .post(createIncident);

router.route("/:id")
  .get(getIncidentById)
  .patch(updateIncident);

module.exports = router;
