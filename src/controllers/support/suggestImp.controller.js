import SuggestImp from "../../models/support/suggestImp.model.js"
import mongoose from "mongoose";
import { redisClient } from "../../config/redis.js"
import { checkAdminPermission } from "../../helpers/checkPermission.helpers.js"
import checkAndIncrementLimit from "../../helpers/rateLimit.helpers.js";

// Create Suggestion
export const createSuggestion = async (request, reply) => {
    try {
        const user = request.user;
        const userId = user._id;

        if (!user.is_email_verified) {
        return reply.code(400).send({ success: false, message: "Verify your email address first" });
        }
        
        if (!user.is_phone_verified) {
        return reply.code(400).send({ success: false, message: "Verify your phone number first" });
        }

        const { category, title, description, urgency, tags } = request.body;

        // collect missing required fields
        const missingFields = [
            !category && "category",
            !title && "title",
            !urgency && "urgency"
        ].filter(Boolean);

        if (missingFields.length > 0) {
            return reply.code(400).send({
                success: false,
                message: "Some required fields are missing",
                missingFields
            });
        }

        if (!["low", "medium", "high"].includes(urgency)) {
            return reply.code(400).send({ success: false, message: "Invalid urgency value" });
        }

        // 🔒 Rate limit: max 2 suggestions per user per 24 hours
        const rateLimitKey = `suggestion_create_count:${userId}`;
        const newCount = await checkAndIncrementLimit(rateLimitKey, 2, 60 * 60 * 24);
        if (newCount === -1) {
            return reply.code(429).send({
                success: false,
                message: "Daily suggestion limit reached. Try again after 24 hours."
            });
        }

        const suggestion = await SuggestImp.create({
            category,
            title,
            description,
            urgency,
            created_by: userId,
            tags,
            status: "pending"
        });

        return {
            success: true,
            message: "Suggestion created successfully",
            data: suggestion
        };

    } catch (error) {
        console.error("Create suggestion error:", error);
        return reply.code(500).send({ success: false, message: "Internal Server Error" });
    }
};

// Update Suggestion
export const updateSuggestionStatus = async (request, reply) => {
    try {
        const { id } = request.params;
        const { status } = request.body;
        const userId = request.user._id;

        const check = await checkAdminPermission(userId, ["super_admin", "org_admin", "support_staff"], "update_suggestions_status");
        if (!check.ok) return reply.code(403).send({ success: false, message: check.message });

        // Validate required field
        if (!status) {
            return reply.code(400).send({
                success: false,
                message: "Status is required"
            });
        }

        // Validate enum
        if (!["pending", "approved", "rejected"].includes(status)) {
            return reply.code(400).send({
                success: false,
                message: "Invalid status value. Must be pending, approved, or rejected"
            });
        }

        const suggestion = await SuggestImp.findOneAndUpdate(
            { suggestion_id: id },
            { status, updated_at: Date.now() },
            { new: true }
        );

        if (!suggestion) {
            return reply.code(404).send({
                success: false,
                message: "Suggestion not found"
            });
        }

        return {
            success: true,
            data: suggestion
        };

    } catch (error) {
        console.error("Update suggestion status error:", error);
        return reply.code(500).send({ success: false, message: "Internal Server Error" });
    }
};

// Get Suggestions with Pagination, Search, Filter
export const getSuggestions = async (request, reply) => {
    try {
        const { search, category, urgency, status, page = 1, limit = 10 } = request.query || {};
        const userId = request.user._id;

        const check = await checkAdminPermission(userId, ["super_admin", "org_admin", "support_staff"], "view_suggestions");
        if (!check.ok) return reply.code(403).send({ success: false, message: check.message });

        const query = {};

        if (category) query.category = category;
        if (urgency) query.urgency = urgency;
        if (status) query.status = status;

        if (search) {
            const escapedSearch = search.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
            const searchRegex = new RegExp(escapedSearch, "i");
            query.$or = [
                { title: searchRegex },
                { description: searchRegex },
                { category: searchRegex }
            ];
        }

        const currentPage = Math.max(1, parseInt(String(page), 10) || 1);
        const limitPerPage = Math.min(Math.max(1, parseInt(String(limit), 10) || 10), 100);
        const skip = (currentPage - 1) * limitPerPage;

        const totalSuggestions = await SuggestImp.countDocuments(query);

        const suggestions = await SuggestImp.find(query)
            .sort({ created_at: -1, _id: -1 })
            .skip(skip)
            .limit(limitPerPage);

        const totalPages = Math.ceil(totalSuggestions / limitPerPage);

        const fullData = {
            success: true,
            data: suggestions,
            pagination: {
                page: currentPage,
                limit: limitPerPage,
                total: totalSuggestions,
                totalPages,
                nextPage: currentPage < totalPages ? currentPage + 1 : null,
                prevPage: currentPage > 1 ? currentPage - 1 : null
            }
        }

        return fullData;

    } catch (error) {
        console.error("Get suggestions error:", error);
        return reply.code(500).send({ success: false, message: "Internal Server Error" });
    }
};

// Get Suggestion by ID
export const getSuggestionById = async (request, reply) => {
    try {
        const { id } = request.params;
        const userId = request.user._id;

        const check = await checkAdminPermission(userId, ["super_admin", "org_admin", "support_staff"], "view_suggestions");
        if (!check.ok) return reply.code(403).send({ success: false, message: check.message });

        // Validate ObjectId format
        if (!mongoose.Types.ObjectId.isValid(id)) {
        return reply.code(400).send({
            success: false,
            message: "Invalid ObjectId format"
        });
        }

        const suggestion = await SuggestImp.findById(id);

        if (!suggestion) {
        return reply.code(404).send({
            success: false,
            message: "Suggestion not found"
        });
        }

        return suggestion;
    } catch (error) {
        console.error("Get suggestion by ID error:", error);
        return reply.code(500).send({
        success: false,
        message: "Internal Server Error"
        });
    }
};

