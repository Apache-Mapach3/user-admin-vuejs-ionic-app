import type {
  LoginCommand,
  CreateUserCommand,
  UpdateUserCommand,
  DeleteUserCommand,
  RegisterCommand,
  RequestPasswordResetCommand,
  ConfirmPasswordResetCommand,
} from '../../dto/commands/user-commands';
import type {
  CreateCountryCommand,
  UpdateCountryCommand,
  DeleteCountryCommand,
} from '../../dto/commands/country-commands';
import type {
  GetUserQuery,
  ListUsersQuery,
  UserDateReportQuery,
  UserStatusReportQuery,
} from '../../dto/queries/user-queries';
import type {
  GetCountryQuery,
  ListCountriesQuery,
  CountryPopulationReportQuery,
  CountryContinentReportQuery,
} from '../../dto/queries/country-queries';
import type {
  UserResponse,
  SessionResponse,
  UserStatusReport,
  UserDateReport,
} from '../../dto/responses/user-responses';
import type {
  CountryResponse,
  CountryContinentReport,
  CountryPopulationReport,
} from '../../dto/responses/country-responses';

export interface LoginUseCase { login(command: LoginCommand): Promise<SessionResponse> }
export interface SessionUseCase {
  currentSession(): SessionResponse | null;
  restoreSession(): Promise<SessionResponse | null>;
  clearSession(): void;
  logout(): void;
}
export interface CreateUserUseCase { create(command: CreateUserCommand): Promise<UserResponse> }
export interface ListUsersUseCase { list(query?: ListUsersQuery): Promise<UserResponse[]> }
export interface GetUserUseCase { get(query: GetUserQuery): Promise<UserResponse> }
export interface UpdateUserUseCase { update(command: UpdateUserCommand): Promise<UserResponse> }
export interface DeleteUserUseCase { delete(command: DeleteUserCommand): Promise<void> }
export interface RegisterUseCase { register(command: RegisterCommand): Promise<void> }
export interface PasswordRecoveryUseCase {
  requestReset(command: RequestPasswordResetCommand): Promise<void>;
  confirmReset(command: ConfirmPasswordResetCommand): Promise<void>;
}
export interface ReportUsersUseCase {
  reportUsersByStatus(query?: UserStatusReportQuery): Promise<UserStatusReport>;
  reportUsersByDate(query?: UserDateReportQuery): Promise<UserDateReport>;
}
export interface CreateCountryUseCase { createCountry(command: CreateCountryCommand): Promise<CountryResponse> }
export interface ListCountriesUseCase { listCountries(query?: ListCountriesQuery): Promise<CountryResponse[]> }
export interface GetCountryUseCase { getCountry(query: GetCountryQuery): Promise<CountryResponse> }
export interface UpdateCountryUseCase { updateCountry(command: UpdateCountryCommand): Promise<CountryResponse> }
export interface DeleteCountryUseCase { deleteCountry(command: DeleteCountryCommand): Promise<void> }
export interface ReportCountriesUseCase {
  reportCountriesByContinent(query?: CountryContinentReportQuery): Promise<CountryContinentReport>;
  reportCountriesByPopulation(query?: CountryPopulationReportQuery): Promise<CountryPopulationReport>;
}

export type UserUseCases =
  LoginUseCase & SessionUseCase & CreateUserUseCase & ListUsersUseCase & GetUserUseCase &
  UpdateUserUseCase & DeleteUserUseCase & RegisterUseCase & PasswordRecoveryUseCase & ReportUsersUseCase;

export type CountryUseCases =
  CreateCountryUseCase & ListCountriesUseCase & GetCountryUseCase & UpdateCountryUseCase &
  DeleteCountryUseCase & ReportCountriesUseCase;

export type UseCases = UserUseCases & CountryUseCases;
