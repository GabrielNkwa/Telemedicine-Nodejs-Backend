// routes/organization.route.js
import {
  createOrganization,
  getOrganizations,
  getOrganizationById,
  updateOrganization,
  deleteOrganization
} from "../../controllers/organization/organization.controller.js";
// import { createOrganizationSchema } from "../../schemas/organization.schema.js";
import parseImageUpload from "../../middleware/imageUpload.middleware.js";


export default async function organizationRoutes(fastify, option) {
    fastify.post(
        "/organization/create", 
        { 
            preHandler: [ fastify.authenticate ], 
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
                fastify.authenticate
            ] 
        }, getOrganizationById
    );

    fastify.put(
        "/organizations/:id", { 
            preHandler: [fastify.authenticate] 
        }, 
        async (request, reply) => {
            await parseImageUpload(request);
            return updateOrganization(request, reply);
        }, 
        
        
    );

    // fastify.delete(
    //     "/organizations/:id", { 
    //         preHandler: [
    //             fastify.authenticate
    //         ] 
    //     }, deleteOrganization
    // );
}