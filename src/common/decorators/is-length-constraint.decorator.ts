import {
  registerDecorator,
  ValidationArguments,
  ValidationOptions,
  ValidatorConstraint,
  ValidatorConstraintInterface,
} from 'class-validator';

@ValidatorConstraint({ name: 'IsLengthConstraint', async: false })
export class IsLengthConstrained implements ValidatorConstraintInterface {
  validate(value: unknown[], args: ValidationArguments) {
    const [propertyToWatch, config] = args.constraints;

    const relatedValue = (args.object as { [propertyToWatch]: unknown })[
      propertyToWatch
    ] as string;

    const requiredLength = config[relatedValue];

    if (!requiredLength) return true;

    return Array.isArray(value) && value.length === requiredLength;
  }

  defaultMessage(args: ValidationArguments): string {
    const [propertyToWatch, config] = args.constraints;
    const relatedValue = (args.object as any)[propertyToWatch];
    const requiredLength = config[relatedValue];
    const actualLength = Array.isArray(args.value) ? args.value.length : 0;

    return `${args.property} must have exactly ${requiredLength} items when ${propertyToWatch} is "${relatedValue}" (currently has ${actualLength}).`;
  }
}

export function IsLengthConstrainedByProperty<T, K extends keyof T>(
  propertyToWatch: K,
  config: Partial<Record<T[K] & string, number>>,
  options?: ValidationOptions,
) {
  return function (object: object, propertyName: string) {
    registerDecorator({
      target: object.constructor,
      propertyName,
      options,
      constraints: [propertyToWatch, config],
      validator: IsLengthConstrained,
    });
  };
}
