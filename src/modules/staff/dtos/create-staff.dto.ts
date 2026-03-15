import { ApiProperty } from '@nestjs/swagger';
import { IsArray, IsUUID } from 'class-validator';
import { CreateUserDto } from 'src/modules/user/dtos/create-user.dto';
import { IsLengthConstrainedByProperty } from '../../../common/decorators/is-length-constraint.decorator';

export class CreateStaffDto extends CreateUserDto {
  @ApiProperty({ example: ['23fccdb6-1e6b-46f5-a978-2a46408398f2'] })
  @IsArray()
  @IsUUID('4', { each: true })
  @IsLengthConstrainedByProperty<CreateStaffDto, 'role'>('role', {
    // Staff: 1,
  })
  locationIds: string[];
}
