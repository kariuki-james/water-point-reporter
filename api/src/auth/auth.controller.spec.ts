import { Test, TestingModule } from '@nestjs/testing';
import { AuthController } from './auth.controller';
import { AuthService } from './auth.service';

describe('AuthController', () => {
  let controller: AuthController;
  const authService = {
    register: jest.fn(),
    login: jest.fn(),
  };

  beforeEach(async () => {
    jest.clearAllMocks();
    const module: TestingModule = await Test.createTestingModule({
      controllers: [AuthController],
      providers: [{ provide: AuthService, useValue: authService }],
    }).compile();

    controller = module.get<AuthController>(AuthController);
  });

  it('delegates registration to the service', async () => {
    const dto = {
      email: 'user@example.com',
      password: 'password123',
      name: 'User',
    };
    authService.register.mockResolvedValue({ access_token: 'token' });

    await expect(controller.register(dto)).resolves.toEqual({
      access_token: 'token',
    });
    expect(authService.register).toHaveBeenCalledWith(dto);
  });

  it('delegates login to the service', async () => {
    const dto = { email: 'user@example.com', password: 'password123' };
    authService.login.mockResolvedValue({ access_token: 'token' });

    await expect(controller.login(dto)).resolves.toEqual({
      access_token: 'token',
    });
    expect(authService.login).toHaveBeenCalledWith(dto);
  });
});
