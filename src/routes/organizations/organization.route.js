// routes/organization.route.js
import {
  createOrganization,
  getOrganizations,
  getOrganizationById,
  updateOrganization,
  deleteOrganization
} from "../../controllers/organization.controller.js";
import { createOrganizationSchema } from "../../schemas/organization.schema.js";



async function organizationRoutes(fastify, options) {
    fastify.register(import("@fastify/multipart")); // enable file uploads
    
    fastify.post(
        "/organization/create", { 
            preHandler: [
                fastify.authenticate
            ], 
            schema: createOrganizationSchema 
        }, createOrganization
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
            preHandler: [
                fastify.authenticate
            ] 
        }, updateOrganization
    );

    fastify.delete(
        "/organizations/:id", { 
            preHandler: [
                fastify.authenticate
            ] 
        }, deleteOrganization
    );
}

export default organizationRoutes;
