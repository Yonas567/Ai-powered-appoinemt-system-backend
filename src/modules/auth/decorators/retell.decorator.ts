import { SetMetadata } from '@nestjs/common';

export const RETELL_ROUTE_TOKEN = 'RETELL_ROUTE_TOKEN';

export const RetellRoute = () => SetMetadata('RETELL_ROUTE', true);
