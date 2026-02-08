// routes/organization.route.js
import {
  createOrganization,
  getOrganizations,
  getOrganizationById,
  updateOrganization,
  verifyOrganization,
  deleteOrganization
} from "../../controllers/organization/organization.controller.js";
// import { createOrganizationSchema } from "../../schemas/organization.schema.js";
import parseImageUpload from "../../middleware/imageUpload.middleware.js";
import checkAdminRole from "../../middleware/isAdmin.middleware.js";
import checkUserProfile from "../../middleware/userProfile.middleware.js";
import checkActiveRole from "../../middleware/roleStatus.middleware.js";

export default async function organizationRoutes(fastify, option) {
    fastify.post(
        "/organization/create", 
        { 
            preHandler: [ fastify.authenticate, checkUserProfile, checkActiveRole ], 
        },
        async (request, reply) => {
            await parseImageUpload(request);
            return createOrganization(request, reply);
        }, 
        
    );

    fastify.get(
        "/organizations/all", { 
            preHandler: [
                fastify.authenticate
            ] 
        }, getOrganizations
    );

    fastify.get(
        "/organizations/:id", { 
            preHandler: [
                fastify.authenticate,
            ] 
        }, getOrganizationById
    );

    fastify.put(
        "/organizations/:id", { 
            preHandler: [fastify.authenticate, checkActiveRole] 
        }, 
        async (request, reply) => {
            await parseImageUpload(request);
            return updateOrganization(request, reply);
        }, 
        
        
    );

    fastify.put(
        "/organizations/:id/verify", { 
            preHandler: [
                fastify.authenticate, 
                checkAdminRole
            ] 
        }, verifyOrganization
    );

    // fastify.delete(
    //     "/organizations/:id", { 
    //         preHandler: [
    //             fastify.authenticate
    //         ] 
    //     }, deleteOrganization
    // );
}