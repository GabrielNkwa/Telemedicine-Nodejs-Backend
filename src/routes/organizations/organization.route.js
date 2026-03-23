// routes/organization.route.js
import {
  createOrganization,
  getOrganizations,
  getOrganizationById,
  updateOrganization,
  verifyOrganization,
  getUserOrganisations,
  deleteOrganization
} from "../../controllers/organization/organization.controller.js";
import *  as organizationSchema from "../../schemas/organization/organization.schema.js"
import parseImageUpload from "../../middleware/imageUpload.middleware.js";
import checkAdminRole from "../../middleware/isAdmin.middleware.js";
import checkUserProfile from "../../middleware/userProfile.middleware.js";
import { checkActiveRole } from "../../middleware/roleStatus.middleware.js";
import Organization from "../../models/organizations/organization.model.js";
import dataAccessLogger from "../../middleware/dataAccessLog.middleware.js"

export default async function organizationRoutes(fastify, option) {
    const redis = option.redis

    fastify.post(
        "/organization/create", 
        { 
            preHandler: [ fastify.authenticate, checkUserProfile, checkActiveRole, dataAccessLogger ],
            schema: organizationSchema.createOrganizationSchema 
        },
        async (request, reply) => {
            await parseImageUpload(request);
            await redis.del(`organizations:all`);
            await redis.del(`user:${request.user._id}:organizations`);
            return createOrganization(request, reply);
        }, 
        
    );

    fastify.get(
        "/organizations/all", { 
            preHandler: [ fastify.authenticate, checkUserProfile, checkActiveRole, dataAccessLogger ],
            schema: organizationSchema.listOrganizationsSchema 
        }, 
        async (request, reply) => {
            const cacheKey = `organizations:all`;

            // Try cache first
            const cachedOrgs = await redis.get(cacheKey);
            if (cachedOrgs) {
              console.log("=============== CACHED ORGANIZATIONS ================");
              console.log(JSON.parse(cachedOrgs));
              return reply.code(200).send(JSON.parse(cachedOrgs));
            }
            // Otherwise fetch from DB via controller
            const organizations = await getOrganizations(request, reply);
            // Cache for 1 hour
            const set = await redis.set(cacheKey, JSON.stringify(organizations), "EX", 3600);
            console.log("================= DB ORGANIZATIONS ===============");
            console.log(organizations);
            return organizations;
        }
    );

    fastify.get(
        "/organizations/user", { 
            preHandler: [fastify.authenticate, checkUserProfile, checkActiveRole, dataAccessLogger],
            schema: organizationSchema.getUserOrganizationsSchema 
        }, 
        async (request, reply) => {
            const cacheKey = `user:${request.user._id}:organizations`;

            // Try cache first
            const cachedOrgs = await redis.get(cacheKey);
            if (cachedOrgs) {
              console.log("============================ CACHED USER ORGANIZATIONS ==============================");
              console.log(JSON.parse(cachedOrgs));
              return reply.code(200).send(JSON.parse(cachedOrgs));
            }
            
            // Otherwise fetch from DB via controller
            const organizations = await getUserOrganisations(request, reply);
            if (!organizations) return;
            // Cache for 1 hour
            await redis.set(cacheKey, JSON.stringify(organizations), "EX", 3600);
            console.log("============================ DB USER ORGANIZATIONS ==============================");
            console.log(organizations);

            return organizations;
        }
    );

    fastify.get(
        "/organizations/:id", { 
            preHandler: [ fastify.authenticate, checkUserProfile, checkActiveRole, dataAccessLogger],
            schema: organizationSchema.getOrganizationByIdSchema  
        }, 
        async (request, reply) => {
            const cacheKey = `organization:${request.params.id}`;  

            // Try cache first
            const cachedOrg = await redis.get(cacheKey);
            if (cachedOrg) {
              console.log("============================ CACHED ORGANIZATION ==============================");
              console.log(JSON.parse(cachedOrg));
              return reply.code(200).send(JSON.parse(cachedOrg));
            }

            // Otherwise fetch from DB via controller
            const organization = await getOrganizationById(request, reply);
            if (!organization) return;
            
            // Cache for 5 minutes
            await redis.set(cacheKey, JSON.stringify(organization), "EX", 3600);
            console.log("============================ DB ORGANIZATION ==============================");
            console.log(organization);
            return organization;
        }

    );


    fastify.put(
        "/organizations/:id", { 
            preHandler: [fastify.authenticate, checkUserProfile, checkActiveRole, dataAccessLogger],
            schema: organizationSchema.updateOrganizationSchema 
        }, 
        async (request, reply) => {
            await redis.del(`organization:${request.params.id}`);
            await redis.del(`organizations:all`);
            await redis.del(`user:${request.user._id}:organizations`);
            await parseImageUpload(request);
            return updateOrganization(request, reply);
        }, 
        
        
    );

    fastify.put(
        "/organizations/:id/verify", { 
            preHandler: [
                fastify.authenticate, 
                checkUserProfile,
                checkAdminRole,
                dataAccessLogger
            ],
            schema: organizationSchema.verifyOrganizationSchema 
        }, 
        async (request, reply) => {
            const org = await Organization.findOne({ organization_id: request.params.id }, "created_by");
            if (org?.created_by) {
                await redis.del(`user:${org.created_by}:organizations`);
            }
            await redis.del(`organization:${request.params.id}`);
            await redis.del(`organizations:all`);
            return verifyOrganization(request, reply);
        }, 
    );

    // fastify.delete(
    //     "/organizations/:id", { 
    //         preHandler: [
    //             fastify.authenticate
    //         ],
    //         schema: organizationSchema.deleteOrganizationSchema 
    //     }, deleteOrganization
    // );
}