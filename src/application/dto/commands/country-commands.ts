import type { CountryInput } from '../../../domain/model/Country';

export interface CreateCountryCommand extends CountryInput {}
export interface UpdateCountryCommand extends CountryInput { id: string }
export interface DeleteCountryCommand { id: string }
