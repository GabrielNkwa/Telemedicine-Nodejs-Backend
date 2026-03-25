import AdminPermission from "../../models/admin/adminPerm.model.js";
import { checkAdminPermission } from "../../helpers/checkPermission.helpers.js"

// GET permissions
export const getPermissions = async (request, reply) => {
  try {
    const userId = request.user._id;

    const check = await checkAdminPermission(userId, ["super_admin"], "view_app_permissions");
    if (!check.ok) {
      return reply.code(403).send({ error: check.message });
    }

    // Extract query params
    const { search, filter, page = 1, limit = 10 } = request.query || {};

    // Build query object
    let query = {};

    // Filtering by key or description
    if (filter) {
      query.$or = [
        { key: filter },
        { description: filter }
      ];
    }

    // Searching (case-insensitive regex)
    if (search) {
      const escapedSearch = search.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
      const searchRegex = new RegExp(escapedSearch, "i");
      query.$or = [
        ...(query.$or || []),
        { key: searchRegex },
        { description: searchRegex }
      ];
    }

    // Pagination setup
    const currentPage = Math.max(1, parseInt(String(page), 10) || 1);
    const limitPerPage = Math.min(Math.max(1, parseInt(String(limit), 10) || 10), 100);
    const skip = (currentPage - 1) * limitPerPage;

    // Count total
    const totalPermissions = await AdminPermission.countDocuments(query);

    // Fetch paginated results
    const permissions = await AdminPermission.find(query)
      .sort({ createdAt: -1, _id: -1 })
      .skip(skip)
      .limit(limitPerPage);

    const totalPages = Math.ceil(totalPermissions / limitPerPage);

    return {
      data: permissions,
      pagination: {
        page: currentPage,
        limit: limitPerPage,
        total: totalPermissions,
        totalPages,
        nextPage: currentPage < totalPages ? currentPage + 1 : null,
        prevPage: currentPage > 1 ? currentPage - 1 : null
      }
    };
  } catch (err) {
    request.log.error(err);
    return reply.code(500).send({ error: "Internal Server Error" });
  }
};

// CREATE a new permission
export const createPermission = async (request, reply) => {
  try {
    const { key, description } = request.body;
    const userId = request.user._id;

    const check = await checkAdminPermission(userId, ["super_admin"], "create_app_permissions");
    if (!check.ok) return reply.code(403).send({ error: check.message });

    if (!key) {
      return reply.code(400).send({ error: "Permission key is required" });
    }

    const exists = await AdminPermission.findOne({ key });
    if (exists) {
      return reply.code(409).send({ error: "Permission already exists" });
    }

    const permission = new AdminPermission({ key, description });
    await permission.save();

    reply.code(201).send({ message: "Permission created", permission });
  } catch (err) {
    console.error(err);
    reply.code(500).send({ error: "Internal Server Error" });
  }
};

// UPDATE an existing permission
export const updatePermission = async (request, reply) => {
  try {
    const { id } = request.params;
    const { key, description } = request.body;

    const userId = request.user._id;
    
    const check = await checkAdminPermission(userId, ["super_admin"], "update_app_permissions");
    if (!check.ok) return reply.code(403).send({ error: check.message });

    const updated = await AdminPermission.findByIdAndUpdate(
      id,
      { key, description },
      { new: true, runValidators: true }
    );

    if (!updated) {
      return reply.code(404).send({ error: "Permission not found" });
    }

    reply.send({ message: "Permission updated", permission: updated });
  } catch (err) {
    console.error(err);
    reply.code(500).send({ error: "Internal Server Error" });
  }
};

// DELETE a permission
export const deletePermission = async (request, reply) => {
  try {
    const { id } = request.params;

    const userId = request.user._id;

    const check = await checkAdminPermission(userId, ["super_admin"], "delete_app_permissions");
    if (!check.ok) return reply.code(403).send({ error: check.message });

    const deleted = await AdminPermission.findByIdAndDelete(id);

    if (!deleted) {
      return reply.code(404).send({ error: "Permission not found" });
    }

    reply.send({ message: "Permission deleted", permission: deleted });
  } catch (err) {
    console.error(err);
    reply.code(500).send({ error: "Internal Server Error" });
  }
};


