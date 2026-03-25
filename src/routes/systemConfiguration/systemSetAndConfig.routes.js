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

import dataAccessLogger from "../../middleware/dataAccessLog.middleware.js"

export default async function sysSetAndConfigRoutes(fastify, options) {
    const redis = options.redis;

    // Feature Flags
    fastify.post("/config/flags/create", {
        preHandler: [ fastify.authenticate, checkAdminRole, superAdmin, dataAccessLogger ],
        schema: featureFlagSchema.createFeatureFlagSchema
    }, async (request, reply) => {
        const result = await createFeatureFlag(request, reply);
        if (reply.statusCode === 201) {
            try {
                await redis.del("config:flags:all");
            } catch (err) {
                request.log.warn({ err }, "Redis DEL failed for feature flags cache");
            }
        }
        return result;
    });

    fastify.put("/config/flags/:id/update", {
        preHandler: [ fastify.authenticate, checkAdminRole, superAdmin, dataAccessLogger ],
        schema: featureFlagSchema.updateFeatureFlagSchema
    }, async (request, reply) => {
        const result = await updateFeatureFlag(request, reply);
        if (reply.statusCode === 200) {
            try {
                await redis.del("config:flags:all");
                await redis.del(`config:flag:${request.params.id}`);
            } catch (err) {
                request.log.warn({ err }, "Redis DEL failed for feature flags cache");
            }
        }
        return result;
    });

    // System Settings
    fastify.post("/config/settings/create", {
        preHandler: [ fastify.authenticate, checkAdminRole, superAdmin, dataAccessLogger ],
        schema: systemSettingSchema.createSystemSettingSchema
    }, async (request, reply) => {
        const result = await createSystemSetting(request, reply);
        if (reply.statusCode === 201) {
            try {
                await redis.del("config:settings:all");
            } catch (err) {
                request.log.warn({ err }, "Redis DEL failed for system settings cache");
            }
        }
        return result;
    });

    fastify.put("/config/settings/:id/update", {
        preHandler: [ fastify.authenticate, checkAdminRole, superAdmin, dataAccessLogger ],
        schema: systemSettingSchema.updateSystemSettingSchema
    }, async (request, reply) => {
        const result = await updateSystemSetting(request, reply);
        if (reply.statusCode === 200) {
            try {
                await redis.del("config:settings:all");
                await redis.del(`config:setting:${request.params.id}`);
            } catch (err) {
                request.log.warn({ err }, "Redis DEL failed for system settings cache");
            }
        }
        return result;
    });

    // GET Feature Flags (cache enabled)
    fastify.get("/config/flags", {
        preHandler: [fastify.authenticate, dataAccessLogger],
        schema: featureFlagSchema.getFeatureFlagsSchema
    }, async (request, reply) => {
        const cacheKey = "config:flags:all";

        let cachedFlags;
        try {
            cachedFlags = await redis.get(cacheKey);
        } catch (err) {
            request.log.warn({ err, cacheKey }, "Redis GET failed, proceeding without cache");
        }

        if (cachedFlags) {
            request.log.debug({ cacheKey }, "Cache hit for feature flags");
            return reply.code(200).send(JSON.parse(cachedFlags));
        }

        const flags = await FeatureFlag.find({ is_enabled: true });
        if (reply.sent || !flags) return;

        try {
            if (flags.length > 0) {
                await redis.set(cacheKey, JSON.stringify(flags), "EX", 3600);
            }
        } catch (err) {
            request.log.warn({ err, cacheKey }, "Redis SET failed");
        }
        request.log.debug({ cacheKey }, "Cache miss, fetched from DB");

        return reply.code(200).send(flags);
    });

    // GET System Settings (cache enabled)
    fastify.get("/config/settings", {
        preHandler: [fastify.authenticate, dataAccessLogger],
        schema: systemSettingSchema.getSystemSettingsSchema
    }, async (request, reply) => {
        const cacheKey = "config:settings:all";

        let cachedSettings;
        try {
            cachedSettings = await redis.get(cacheKey);
        } catch (err) {
            request.log.warn({ err, cacheKey }, "Redis GET failed, proceeding without cache");
        }

        if (cachedSettings) {
            request.log.debug({ cacheKey }, "Cache hit for system settings");
            return reply.code(200).send(JSON.parse(cachedSettings));
        }

        const settings = await SystemSetting.find({ is_public: true });
        if (reply.sent || !settings) return;

        try {
            if (settings.length > 0) {
                await redis.set(cacheKey, JSON.stringify(settings), "EX", 3600);
            }
        } catch (err) {
            request.log.warn({ err, cacheKey }, "Redis SET failed");
        }
        request.log.debug({ cacheKey }, "Cache miss, fetched from DB");

        return reply.code(200).send(settings);
    });

}
