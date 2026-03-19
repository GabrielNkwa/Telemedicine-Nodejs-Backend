import Organization from "../models/organizations/organization.model.js";
import OrganizationMember from "../models/organizations/orgMember.model.js"

export async function checkOrganization(request, reply) {
  try {
    const userId = request.user._id; 

    const bodyOrgId = request.body?.organization_id;
    const paramOrgId = request.params?.organization_id;

    if (bodyOrgId && paramOrgId && String(bodyOrgId) !== String(paramOrgId)) {
      return reply.code(400).send({ error: "Conflicting organization IDs in request body and params" });
    }

    const organization_id = paramOrgId ?? bodyOrgId;
    
    if (!organization_id) {
      return reply.code(400).send({ error: "Organization ID is required" });
    }

    // Find the organization created by this user
    const [organization, org_member] = await Promise.all([
      Organization.findOne({ 
          _id: organization_id,
          created_by: userId 
      }),
      OrganizationMember.findOne({ 
          organization_id: organization_id,
          user_id: userId,
          status: "active",
      })
    ]);

    if (!organization) {
        if (!org_member) {
            return reply.code(403).send({ error: "You are not authorized to manage this organization." });
        }
    }

    // Attach organization_id to request for downstream handlers
    request.organization_id = organization_id;
  } catch (error) {
    request.log.error(error, "Error checking organization");
    reply.code(500).send({ error: "Server error while checking organization" });
  }
}

// Middleware to check if user has an organization
export async function checkIfUserHasOrganization(request, reply) {
  try {
    const userId = request.user._id; // comes from fastify.authenticate (JWT payload)

    // Find the organization created by this user
    const organization = await Organization.findOne({ 
      created_by: userId, 
    });
    
    if (!organization) {
      return reply.code(403).send({ error: "You are not authorized to create a medication, try creating an organization." });
    }

    console.log(`User ${userId} belongs to organization ${organization._id}`);
    request.organization_id = organization._id;
  } catch (error) {
    reply.code(500).send({ error: "Server error while checking organization" });
  }
}

export default async function checkOrgMembership(request, reply) {
  try {
    const userId = request.user?._id;
    const orgId = request.params.organization_id;

    if (!userId || !orgId) {
      return reply.code(400).send({ error: "Missing user or organization ID" });
    }

    const membership = await OrganizationMember.findOne({
      user_id: userId,
      organization_id: orgId,
      status: "active"
    });

    if (!membership) {
      return reply.code(403).send({ error: "User is not an active member of this organization" });
    }

    // Attach membership info to request for downstream use
    request.membership = membership;
  } catch (err) {
    request.log.error(err, "Error checking organization membership");
    return reply.code(500).send({ error: "Internal server error" });
  }
}


