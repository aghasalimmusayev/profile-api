const request = require('supertest')
const createApp = require('../../app')
const { pool, initDatabase } = require('../../config/database')
describe('Auth API Endpoint', () => {
    let app;
    beforeAll(async () => {
        await initDatabase()
        app = createApp()
    })
    afterAll(async () => {
        await pool.end() // database-in islemesini dayandiririq
    })
    afterEach(async () => {
        await pool.query("delete from users where email like 'test%'")
    })
    describe('POST /auth/register', () => {
        const validUser = {
            email: 'test@example.com',
            password: 'test123!@#',
            firstName: 'Test',
            lastName: 'User'
        }
        it('should register a new user succesfully', async () => {
            const response = await request(app)
                .post('/auth/register')
                .send(validUser)
                .expect(201)
            expect(response.body).toHaveProperty('data')
            expect(response.body.data).toHaveProperty('token')
            expect(response.body).toHaveProperty('success', true)
            expect(response.body.data.user).toHaveProperty('email', validUser.email)
            expect(response.body.data.user).not.toHaveProperty('password')
        })
        it('should fail with missing email', async () => {
            const response = await request(app)
                .post('/auth/register')
                .send({ ...validUser, email: undefined })
                .expect(400)
            expect(response.body).toHaveProperty('success', false)
            expect(response.body).toHaveProperty('errors')
        })
        it('should fail wrong format email', async () => {
            const response = await request(app)
                .post('/auth/register')
                .send({ ...validUser, email: 'invalid-email' })
                .expect(400)
            expect(response.body).toHaveProperty('success', false)
        })
        it('should fail with weak password', async () => {
            const response = await request(app)
                .post('/auth/register')
                .send({ ...validUser, password: '123' })
                .expect(400)
            expect(response.body).toHaveProperty('success', false)
        })
        it('should fail when email already exists', async () => {
            await request(app).post('/auth/register').send(validUser)
            const response = await request(app)
                .post('/auth/register')
                .send(validUser)
                .expect(409)
            expect(response.body).toHaveProperty('success', false)
            expect(response.body).toHaveProperty('message')
        })
    })
})
