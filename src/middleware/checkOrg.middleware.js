import Organization from "../models/organizations/organization.model.js";

// Middleware to check if user has an organization
export async function checkOrganization(request, reply) {
  try {
    const userId = request.user._id; // comes from fastify.authenticate (JWT payload)

    const {organization_id} =  request.body;

    // Find the organization created by this user
    const organization = await Organization.findOne({ 
      created_by: userId, 
      _id: organization_id 
    });

    if (!organization) {
      return reply.code(403).send({ error: "User does not belong to an organization" });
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
