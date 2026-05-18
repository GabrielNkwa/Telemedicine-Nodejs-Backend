import GetAnswer from "../../models/support/answers.model.js"
import AdminProfile from "../../models/userProfiles/adminProfile.model.js"
import mongoose from "mongoose";
import { redisClient } from "../../config/redis.js"
import { checkAdminPermission } from "../../helpers/checkPermission.helpers.js"

// User: Ask a Question
export const askQuestion = async (request, reply) => {
    try {
        const user = request.user;
        const userId = user._id;

        if (!user.is_email_verified) {
        return reply.code(400).send({ success: false, message: "Verify your email address first" });
        }
        if (!user.is_phone_verified) {
        return reply.code(400).send({ success: false, message: "Verify your phone number first" });
        }

        const { question, category, tags } = request.body;
        if (!question) {
        return reply.code(400).send({ success: false, message: "Question is required" });
        }

        // 🔒 Rate limit: max 3 questions per user per 24 hours
        const rateLimitKey = `question_create_count:${userId}`;
        let currentCount = await redisClient.get(rateLimitKey);
        currentCount = currentCount ? parseInt(currentCount, 10) : 0;
        
        if (currentCount >= 3) {
            await redisClient.expire(rateLimitKey, 60 * 60 * 24);
        }

        const newQuestion = await GetAnswer.create({
            question,
            category,
            tags,
            created_by: userId,
            status: "draft" // unanswered until admin responds
        });

        // Increment after successful creation
        const newCount = await redisClient.incr(rateLimitKey);
        if (newCount === 1) {
            await redisClient.expire(rateLimitKey, 60 * 60 * 24);
        }   

        // Check after increment
        if (newCount > 3) {
            return reply.code(429).send({
                success: false,
                message: "Daily question limit reached. Try again after 24 hours."
            });
        }

        return {
            success: true,
            message: "Question submitted successfully",
            data: newQuestion
        };

    } catch (error) {
        console.error("Ask question error:", error);
        return reply.code(500).send({ success: false, message: "Internal Server Error" });
    }
};

// Admin: Provide Answer & Publish
export const provideAnswer = async (request, reply) => {
    try {
        const { id } = request.params;
        const { answer, status } = request.body;
        const userId = request.user._id;

        const check = await checkAdminPermission(userId, ["super_admin", "org_admin", "support_staff"], "answer_questions");
        if (!check.ok) return reply.code(403).send({ success: false, message: check.message });

        if (!answer) {
        return reply.code(400).send({ success: false, message: "Answer text is required" });
        }

        if (status && !["draft", "published", "archived"].includes(status)) {
        return reply.code(400).send({ success: false, message: "Invalid status value" });
        }

        const updatedAnswer = await GetAnswer.findOneAndUpdate(
        { answer_id: id },
        { answer, status: status || "published" },
        { new: true }
        );

        if (!updatedAnswer) {
        return reply.code(404).send({ success: false, message: "Question not found" });
        }

        return { success: true, data: updatedAnswer };

    } catch (error) {
        console.error("Provide answer error:", error);
        return reply.code(500).send({ success: false, message: "Internal Server Error" });
    }
};

// Get Answers (only published for users)
export const getAnswers = async (request, reply) => {
    try {
        const { search, category, page = 1, limit = 10 } = request.query || {};

        const query = { status: "published" }; // enforce published filter for users
        if (category) query.category = category;

        if (search) {
        const escapedSearch = search.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
        const searchRegex = new RegExp(escapedSearch, "i");
        query.$or = [
            { question: searchRegex },
            { answer: searchRegex },
            { category: searchRegex }
        ];
        }

        const currentPage = Math.max(1, parseInt(String(page), 10) || 1);
        const limitPerPage = Math.min(Math.max(1, parseInt(String(limit), 10) || 10), 100);
        const skip = (currentPage - 1) * limitPerPage;

        const totalAnswers = await GetAnswer.countDocuments(query);
        const answers = await GetAnswer.find(query)
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limitPerPage);

        const totalPages = Math.ceil(totalAnswers / limitPerPage);

        return {
        success: true,
        data: answers,
        pagination: {
            page: currentPage,
            limit: limitPerPage,
            total: totalAnswers,
            totalPages,
            nextPage: currentPage < totalPages ? currentPage + 1 : null,
            prevPage: currentPage > 1 ? currentPage - 1 : null
        }
        };

    } catch (error) {
        console.error("Get answers error:", error);
        return reply.code(500).send({ success: false, message: "Internal Server Error" });
    }
};

// Get Answer by ID (only published for users)
export const getAnswerById = async (request, reply) => {
    try {
        const { id } = request.params;

        if (!mongoose.Types.ObjectId.isValid(id)) {
        return reply.code(400).send({ success: false, message: "Invalid ObjectId format" });
        }

        const answer = await GetAnswer.findOne({ _id: id, status: "published" });

        if (!answer) {
        return reply.code(404).send({ success: false, message: "Answer not found or not published" });
        }

        return { success: true, data: answer };

    } catch (error) {
        console.error("Get answer by ID error:", error);
        return reply.code(500).send({ success: false, message: "Internal Server Error" });
    }
};


