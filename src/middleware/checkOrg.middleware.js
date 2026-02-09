import Organization from "../models/organizations/organization.model.js";

// Middleware to check if user has an organization
export async function checkOrganization(request, reply) {
  try {
    const userId = request.user._id; // comes from fastify.authenticate (JWT payload)

    const {organization_id} =  request.body;

    if (!organization_id) {
      return reply.code(400).send({ error: "Organization ID is required" });
    }

    // Find the organization created by this user
    const organization = await Organization.findOne({ 
      created_by: userId, 
      _id: organization_id 
    });
    
    if (!organization) {
      return reply.code(403).send({ error: "You are not authorized to manage this organization" });
    }

    // Attach organization_id to request for downstream handlers
    if (organization) {
      console.log(`User ${userId} belongs to organization ${organization._id}`);
    }

    request.organization_id = organization_id;
  } catch (error) {
    reply.code(500).send({ error: "Server error while checking organization" });
  }
}
