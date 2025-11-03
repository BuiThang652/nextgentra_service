import { registerDecorator, ValidationOptions, ValidationArguments } from 'class-validator';

export function IsEmailOrUsername(validationOptions?: ValidationOptions) {
  return function (object: Object, propertyName: string) {
    registerDecorator({
      name: 'isEmailOrUsername',
      target: object.constructor,
      propertyName: propertyName,
      options: validationOptions,
      validator: {
        validate(value: any, args: ValidationArguments) {
          if (!value || typeof value !== 'string') {
            return false;
          }

          // Check if it's a valid email
          const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
          if (emailRegex.test(value)) {
            return true;
          }

          // Check if it's a valid username (alphanumeric, underscore, dot, at least 3 characters)
          const usernameRegex = /^[a-zA-Z0-9_.]{3,}$/;
          if (usernameRegex.test(value)) {
            return true;
          }

          return false;
        },
        defaultMessage(args: ValidationArguments) {
          return 'Vui lòng nhập địa chỉ email hợp lệ hoặc tên đăng nhập (ít nhất 3 ký tự, chỉ cho phép chữ, số, dấu gạch dưới và dấu chấm)';
        },
      },
    });
  };
}