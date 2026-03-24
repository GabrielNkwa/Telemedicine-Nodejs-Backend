// routes/configRoutes.js
import {
    createFeatureFlag,
    updateFeatureFlag
} from "../../controllers/systemConfiguration/featureFlag.controller.js";

import {
    createSystemSetting,
    updateSystemSetting
} from "../../controllers/systemConfiguration/systemSetting.controller.js";

import FeatureFlag from "../../models/systemConfiguration/featureFlags.model.js";
import SystemSetting from "../../models/systemConfiguration/sysSettings.model.js";

import checkAdminRole from "../../middleware/isAdmin.middleware.js";
import { superAdmin } from "../../middleware/isAdmin.middleware.js";

import * as featureFlagSchema from "../../schemas/systemConfiguration/featureFlag.schema.js"
import * as systemSettingSchema from "../../schemas/systemConfiguration/systemSetting.schema.js"

export default async function sysSetAndConfigRoutes(fastify, options) {
    const redis = options.redis;

    // Feature Flags
    fastify.post("/config/flags/create", {
        preHandler: [ fastify.authenticate, checkAdminRole, superAdmin ],
        schema: featureFlagSchema.createFeatureFlagSchema
    }, async (request, reply) => {
        const result = await createFeatureFlag(request, reply);
        if (reply.statusCode === 201) {
            await redis.del("config:flags:all");
        }
        return result;
    });

    fastify.put("/config/flags/:id/update", {
        preHandler: [ fastify.authenticate, checkAdminRole, superAdmin ],
        schema: featureFlagSchema.updateFeatureFlagSchema
    }, async (request, reply) => {
        const result = await updateFeatureFlag(request, reply);
        if (reply.statusCode === 200) {
            await redis.del("config:flags:all");
            await redis.del(`config:flag:${request.params.id}`);
        }
        return result;
    });

    // System Settings
    fastify.post("/config/settings/create", {
        preHandler: [ fastify.authenticate, checkAdminRole, superAdmin ],
        schema: systemSettingSchema.createSystemSettingSchema
    }, async (request, reply) => {
        const result = await createSystemSetting(request, reply);
        if (reply.statusCode === 201) {
            await redis.del("config:settings:all");
        }
        return result;
    });

    fastify.put("/config/settings/:id/update", {
        preHandler: [ fastify.authenticate, checkAdminRole, superAdmin ],
        schema: systemSettingSchema.updateSystemSettingSchema
    }, async (request, reply) => {
        const result = await updateSystemSetting(request, reply);
        if (reply.statusCode === 200) {
            await redis.del("config:settings:all");
            await redis.del(`config:setting:${request.params.id}`);
        }
        return result;
    });

    // Get Feature Flags (cached)
    fastify.get("/config/flags", {
        preHandler: [ fastify.authenticate ],
        schema: featureFlagSchema.getFeatureFlagsSchema
    }, async (request, reply) => {
        const cacheKey = "config:flags:all";
        const cachedFlags = await redis.get(cacheKey);
        if (cachedFlags) {
            console.log("===== CACHED FEATURE FLAGS =====");
            return reply.code(200).send(JSON.parse(cachedFlags));
        }

        const flags = await FeatureFlag.find({ is_enabled: true });
        if (flags.length > 0) {
            await redis.set(cacheKey, JSON.stringify(flags), "EX", 3600);
            console.log("===== DB FEATURE FLAGS =====");
        }
        return reply.code(200).send(flags);
    });

    // Get System Settings (cached)
    fastify.get("/config/settings", {
        preHandler: [ fastify.authenticate ],
        schema: systemSettingSchema.getSystemSettingsSchema
    }, async (request, reply) => {
        const cacheKey = "config:settings:all";
        const cachedSettings = await redis.get(cacheKey);
        if (cachedSettings) {
            console.log("===== CACHED SYSTEM SETTINGS =====");
            return reply.code(200).send(JSON.parse(cachedSettings));
        }

        const settings = await SystemSetting.find({ is_public: true });
        if (settings.length > 0) {
            await redis.set(cacheKey, JSON.stringify(settings), "EX", 3600);
            console.log("===== DB SYSTEM SETTINGS =====");
        }
        return reply.code(200).send(settings);
    });
}
