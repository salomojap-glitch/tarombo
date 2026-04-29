import api from './api';
import type {
  ApiResponse,
  PaginatedResponse,
  Person,
  ListQueryParams,
  FamilyTreeData,
  CreatePersonRequest,
  LinkSpouseRequest
} from '../types';

export const personService = {
  /**
   * Get paginated list of persons
   */
  async getPersons(params?: ListQueryParams): Promise<PaginatedResponse<Person>> {
    const response = await api.get<PaginatedResponse<Person>>('/persons/', { params });
    return response.data;
  },

  /**
   * Get single person detail by ID
   */
  async getPerson(id: string): Promise<Person> {
    const response = await api.get<ApiResponse<Person>>(`/persons/${id}/`);
    return response.data.data;
  },

  /**
   * Get family tree for a person
   */
  async getFamilyTree(id: string, depth: number = 8): Promise<FamilyTreeData> {
    const response = await api.get<ApiResponse<FamilyTreeData>>(`/persons/${id}/family-tree`, {
      params: { depth }
    });
    return response.data.data;
  },

  /**
   * Create a new person
   */
  async createPerson(data: CreatePersonRequest): Promise<Person> {
    const response = await api.post<ApiResponse<Person>>('/persons/', data);
    return response.data.data;
  },

  /**
   * Update an existing person
   */
  async updatePerson(id: string, data: CreatePersonRequest): Promise<Person> {
    const response = await api.put<ApiResponse<Person>>(`/persons/${id}/`, data);
    return response.data.data;
  },

  /**
   * Delete a person
   */
  async deletePerson(id: string): Promise<void> {
    await api.delete(`/persons/${id}/`);
  },

  /**
   * Link a spouse to a person
   */
  async addSpouse(personId: string, data: LinkSpouseRequest): Promise<void> {
    await api.post(`/persons/${personId}/spouses`, data);
  }
};
