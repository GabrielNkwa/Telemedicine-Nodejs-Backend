import * as getAnswerController from "../../controllers/support/answers.controller.js";
import * as getAnswerSchema from "../../schemas/support/answers.schema.js";
import dataAccessLogger from "../../middleware/dataAccessLog.middleware.js";
import {checkActiveRole} from "../../middleware/roleStatus.middleware.js";
import checkAdminRole from "../../middleware/isAdmin.middleware.js"

export default async function getAnswerRoutes(fastify, options) {
    const redis = options.redis;

    //========== LIST Answers ============
    fastify.get("/answers/all/get", {
        preHandler: [fastify.authenticate, checkActiveRole],
        onResponse: [dataAccessLogger],
        schema: getAnswerSchema.getAnswersSchema
    }, async (request, reply) => {
        const queryEntries = Object.entries(request.query || {})
        .filter(([, value]) => value !== undefined && value !== null && value !== "");

        const isSearch = queryEntries.some(([key]) => key === "search");

        if (isSearch) {
        const answers = await getAnswerController.getAnswers(request, reply);
        request.log.debug("Cache skipped due to search query, fetched from DB");
        return answers;
        }

        const filterKey = queryEntries.length > 0
        ? queryEntries
            .sort(([a], [b]) => a.localeCompare(b))
            .map(([key, value]) => `${key}:${Array.isArray(value) ? value.join(",") : value}`)
            .join("|")
        : "all";

        let version = "0";
        try {
        version = (await redis.get("answers:list:version")) || "0";
        } catch (err) {
        request.log.warn({ err }, "Redis version lookup failed, using default cache namespace");
        }

        const cacheKey = `answers:list:v${version}:${filterKey}`;

        let cachedAnswers;
        try {
        cachedAnswers = await redis.get(cacheKey);
        } catch (err) {
        request.log.warn({ err, cacheKey }, "Redis GET failed, proceeding without cache");
        }

        if (cachedAnswers) {
        request.log.debug({ cacheKey }, "Cache hit for answers list");
        return reply.code(200).send(JSON.parse(cachedAnswers));
        }

        const answers = await getAnswerController.getAnswers(request, reply);
        if (reply.sent || !answers) return;

        try {
        await redis.set(cacheKey, JSON.stringify(answers), "EX", 3600);
        } catch (err) {
        request.log.warn({ err, cacheKey }, "Redis SET failed");
        }
        request.log.debug({ cacheKey }, "Cache miss, fetched from DB");

        return answers;
    });

    //========== GET Answer by ID ============
    fastify.get("/answers/:id/get", {
        preHandler: [fastify.authenticate, checkActiveRole],
        onResponse: [dataAccessLogger],
        schema: getAnswerSchema.getAnswerByIdSchema
    }, async (request, reply) => {
        const cacheKey = `answer:${request.params.id}`;

        let cachedAnswer;
        try {
        cachedAnswer = await redis.get(cacheKey);
        } catch (err) {
        request.log.warn({ err, cacheKey }, "Redis GET failed, proceeding without cache");
        }

        if (cachedAnswer) {
        request.log.debug({ cacheKey }, "Cache hit for answer by ID");
        return reply.code(200).send(JSON.parse(cachedAnswer));
        }

        const answer = await getAnswerController.getAnswerById(request, reply);
        if (reply.sent || !answer) return;

        try {
        await redis.set(cacheKey, JSON.stringify(answer), "EX", 3600);
        } catch (err) {
        request.log.warn({ err, cacheKey }, "Redis SET failed");
        }
        request.log.debug({ cacheKey }, "Cache miss, fetched from DB");

        return answer;
    });

    //========== USER: Ask Question (invalidate list cache) ============
    fastify.post("/answers/question/create", {
        preHandler: [fastify.authenticate, checkActiveRole],
        onResponse: [dataAccessLogger],
        schema: getAnswerSchema.askQuestionSchema
    }, async (request, reply) => {
        const result = await getAnswerController.askQuestion(request, reply);
        if (result?.success) {
        try {
            await redis.incr("answers:list:version");
            request.log.debug("Answers list cache namespace bumped after question create");
        } catch (err) {
            request.log.warn({ err }, "Redis version bump failed after question create");
        }
        }
        return result;
    });

    //========== ADMIN: Provide Answer (invalidate list + item cache) ============
    fastify.put("/answers/:id/provide", {
        preHandler: [fastify.authenticate, checkAdminRole],
        onResponse: [dataAccessLogger],
        schema: getAnswerSchema.provideAnswerSchema
    }, async (request, reply) => {
        const result = await getAnswerController.provideAnswer(request, reply);
        if (result?.success) {
        try {
            await redis.incr("answers:list:version");
            await redis.del(`answer:${request.params.id}`);
            request.log.debug("Cache namespace bumped and item cache invalidated after provide answer");
        } catch (err) {
            request.log.warn({ err }, "Redis invalidation failed after provide answer");
        }
        }
        return result;
    });
}
