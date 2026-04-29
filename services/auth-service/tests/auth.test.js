const request = require('supertest');
const app = require('../src/app');
const mongoose = require('mongoose');

describe('Auth Service - API Tests', () => {
    // Disconnect mongoose after tests if it connected to prevent open handles
    afterAll(async () => {
        if (mongoose.connection.readyState !== 0) {
            await mongoose.disconnect();
        }
    });

    describe('GET /health', () => {
        it('should return a 200 OK status and correct service label', async () => {
            const response = await request(app).get('/health');
            expect(response.status).toBe(200);
            expect(response.body).toHaveProperty('status', 'ok');
            expect(response.body).toHaveProperty('service', 'auth-service');
        });
    });

    describe('POST /api/auth/login', () => {
        it('should return 400 if validation fails (e.g. missing body)', async () => {
            const response = await request(app)
                .post('/api/auth/login')
                .send({});
            
            expect(response.status).toBe(400);
            // Assuming your Joi validation returns an error property
            expect(response.body).toHaveProperty('error'); 
        });
    });
});
