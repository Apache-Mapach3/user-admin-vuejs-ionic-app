import type { CountryInput } from '../../../domain/model/Country';

export type CreateCountryCommand = CountryInput;
export interface UpdateCountryCommand extends CountryInput { id: string }
export interface DeleteCountryCommand { id: string }
