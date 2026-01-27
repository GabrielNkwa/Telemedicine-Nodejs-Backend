import UserProfile from '../../models/users/userProfile.model.js';
import User from '../../models/users/user.model.js';
import uploadToCloudinary from "../../helpers/cloudinary.helper.js"
import fs from "fs"

export const upsertProfile = async (request, reply) => {
  try {
    const userId = request.user.user_id;

    const allowedFields = [
      'first_name','last_name','middle_name','date_of_birth','gender',
      'bio','location_country','location_state','location_city','location_address',
      'postal_code','preferred_language','timezone'
    ];

    const updateData = {};
    allowedFields.forEach(f => {
      if (request.body[f] !== undefined) updateData[f] = request.body[f];
    });

    //save profile photo to cloudinary and get the url and publicId in return
    if (request.file) {
      const { url, publicId } = await uploadToCloudinary(request.file.path);
      updateData.profile_photo_url = { url, publicId };

      fs.unlinkSync(request.file.path);
    }

    if (!updateData.first_name || !updateData.last_name)
      return reply.code(400).send({ error: 'first_name and last_name required' });

    const profile = await UserProfile.findOneAndUpdate(
      { user_id: userId },
      { $set: updateData, $setOnInsert: { user_id: userId } },
      { new: true, upsert: true, runValidators: true }
    );

    await User.findByIdAndUpdate(userId, { profile_completed: true });

    reply.send({ message: 'Profile updated', profile });
  } catch (err) {
    console.error(err);
    reply.code(500).send({ error: 'Internal Server Error' });
  }
};

export const getProfile = async (request, reply) => {
  try {
    const profile = await UserProfile.findOne({ user_id: request.user.user_id });
    if (!profile) return reply.code(404).send({ error: 'Profile not found' });

    reply.send({ profile });
  } catch (err) {
    console.error(err);
    reply.code(500).send({ error: 'Internal Server Error' });
  }
};
