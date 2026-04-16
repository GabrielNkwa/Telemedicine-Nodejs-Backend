// src/controllers/socialMedia/community.controller.js

import Community from "../../models/socialMedia/communities.model.js";
import CommunityMember from "../../models/socialMedia/communityMembers.model.js";
import Post from "../../models/socialMedia/posts.model.js";

/**
 * Create a new community
 */
export async function createCommunity(request, reply) {
    try {
        const userId = request.user._id;
        const communityData = {
            ...request.body,
            created_by: userId
        };

        const community = new Community(communityData);
        await community.save();

        // Creator becomes the first admin member
        const membership = new CommunityMember({
            community_id: community._id,
            user_id: userId,
            role: "admin",
            invitation_status: "approved"
        });
        await membership.save();

        // Update member count
        community.member_count = 1;
        await community.save();

        return reply.code(201).send(community);
    } catch (err) {
        request.log.error(err, "Failed to create community");
        return reply.code(500).send({ error: "Internal server error" });
    }
}

/**
 * Get all public communities with search/filter
 */
export async function getCommunities(request, reply) {
    try {
        const { search, type, page = 1, limit = 10 } = request.query || {};

        // Base query: only public communities
        let query = { privacy: "public" };

        if (search) {
            const escapedSearch = search.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
            const searchRegex = new RegExp(escapedSearch, "i");
            query.$or = [
                { community_name: searchRegex },
                { community_description: searchRegex }
            ];
        }

        if (type) {
            query.community_type = type;
        }

        const currentPage = Math.max(1, parseInt(String(page), 10) || 1);
        const limitPerPage = Math.min(Math.max(1, parseInt(String(limit), 10) || 10), 100);
        const skip = (currentPage - 1) * limitPerPage;

        const totalCommunities = await Community.countDocuments(query);
        const communities = await Community.find(query)
            .sort({ member_count: -1, _id: -1 })
            .skip(skip)
            .limit(limitPerPage);

        const totalPages = Math.ceil(totalCommunities / limitPerPage);

        return {
            data: communities,
            pagination: {
                page: currentPage,
                limit: limitPerPage,
                total: totalCommunities,
                totalPages
            }
        };
    } catch (err) {
        request.log.error(err, "Failed to fetch communities");
        return reply.code(500).send({ error: "Internal server error" });
    }
}

/**
 * Get communities the user is a member of
 */
export async function getMyCommunities(request, reply) {
    try {
        const userId = request.user._id;

        const memberships = await CommunityMember.find({ 
            user_id: userId,
            invitation_status: "approved" 
        }).populate("community_id");

        const communities = memberships.map(m => m.community_id).filter(c => c !== null);

        // For each community, get the latest post if any
        const result = await Promise.all(communities.map(async (community) => {
            const latestPost = await Post.findOne({ community_id: community._id })
                .sort({ created_at: -1 })
                .lean();
            
            return {
                ...community.toObject(),
                latest_post: latestPost ? latestPost.content : null
            };
        }));

        return result;
    } catch (err) {
        request.log.error(err, "Failed to fetch my communities");
        return reply.code(500).send({ error: "Internal server error" });
    }
}

/**
 * Join a community
 */
export async function joinCommunity(request, reply) {
    try {
        const userId = request.user._id;
        const communityId = request.params.id;

        const community = await Community.findById(communityId);
        if (!community) {
            return reply.code(404).send({ error: "Community not found" });
        }

        const existingMember = await CommunityMember.findOne({
            community_id: communityId,
            user_id: userId
        });

        if (existingMember) {
            return reply.code(400).send({ error: "You are already a member or have a pending request" });
        }

        const membership = new CommunityMember({
            community_id: communityId,
            user_id: userId,
            invitation_status: community.requires_approval ? "requested" : "approved",
            role: "member"
        });

        await membership.save();

        if (!community.requires_approval) {
            community.member_count += 1;
            await community.save();
        }

        return { 
            message: community.requires_approval 
                ? "Join request sent" 
                : "Joined successfully" 
        };
    } catch (err) {
        request.log.error(err, "Failed to join community");
        return reply.code(500).send({ error: "Internal server error" });
    }
}

/**
 * Leave a community
 */
export async function leaveCommunity(request, reply) {
    try {
        const userId = request.user._id;
        const communityId = request.params.id;

        const membership = await CommunityMember.findOneAndDelete({
            community_id: communityId,
            user_id: userId
        });

        if (!membership) {
            return reply.code(400).send({ error: "You are not a member of this community" });
        }

        if (membership.invitation_status === "approved") {
            const community = await Community.findById(communityId);
            if (community) {
                community.member_count = Math.max(0, community.member_count - 1);
                await community.save();
            }
        }

        return { message: "Left successfully" };
    } catch (err) {
        request.log.error(err, "Failed to leave community");
        return reply.code(500).send({ error: "Internal server error" });
    }
}
