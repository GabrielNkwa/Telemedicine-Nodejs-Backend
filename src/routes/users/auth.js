import fp from 'fastify-plugin';
import User from '../../models/users/user.model.js';

export default fp(async (fastify) => {

  /* =========================
     REGISTER
  ========================== */
  fastify.post('/register', async (request, reply) => {
    const { email, phone_number, password } = request.body;

    if (!email || !password) {
      return reply.code(400).send({ error: 'Email and password are required' });
    }

    const existingUser = await User.findOne({
      $or: [{ email }, { phone_number }]
    });

    if (existingUser) {
      return reply.code(409).send({ error: 'User already exists' });
    }

    const password_hash = await fastify.bcrypt.hash(password);

    const user = await User.create({
      email,
      phone_number,
      password_hash,
      account_status: 'pending_verification'
    });

    reply.code(201).send({
      message: 'User registered successfully',
      user
    });
  });

  /* =========================
     LOGIN
  ========================== */
  fastify.post('/login', async (request, reply) => {
    const { email, password } = request.body;

    const user = await User.findOne({ email });
    if (!user) {
      return reply.code(401).send({ error: 'Invalid credentials' });
    }

    if (user.account_status !== 'active') {
      return reply.code(403).send({
        error: 'Account not active',
        status: user.account_status
      });
    }

    const valid = await fastify.bcrypt.compare(password, user.password_hash);
    if (!valid) {
      return reply.code(401).send({ error: 'Invalid credentials' });
    }

    user.last_login_at = new Date();
    await user.save();

    const token = fastify.jwt.sign({
      user_id: user.user_id,
      email: user.email
    });

    reply.send({
      token,
      user
    });
  });

  /* =========================
     PROTECTED PROFILE
  ========================== */
  fastify.get('/profile', {
    preHandler: [fastify.authenticate]
  }, async (request, reply) => {
    const user = await User.findOne({ user_id: request.user.user_id });
    reply.send({ user });
  });

});
