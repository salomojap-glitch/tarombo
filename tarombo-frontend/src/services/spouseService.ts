import api from './api';
import type { 
  ApiResponse, 
  PaginatedResponse, 
  Spouse, 
  ListQueryParams, 
  CreateSpouseRequest 
} from '../types';

export const spouseService = {
  /**
   * Get paginated list of spouses
   */
  async getSpouses(params?: ListQueryParams): Promise<PaginatedResponse<Spouse>> {
    const response = await api.get<PaginatedResponse<Spouse>>('/spouses/', { params });
    return response.data;
  },

  /**
   * Get single spouse detail by ID
   */
  async getSpouse(id: string): Promise<Spouse> {
    const response = await api.get<ApiResponse<Spouse>>(`/spouses/${id}/`);
    return response.data.data;
  },

  /**
   * Create a new spouse
   */
  async createSpouse(data: CreateSpouseRequest): Promise<Spouse> {
    const response = await api.post<ApiResponse<Spouse>>('/spouses/', data);
    return response.data.data;
  },

  /**
   * Update an existing spouse
   */
  async updateSpouse(id: string, data: CreateSpouseRequest): Promise<Spouse> {
    const response = await api.put<ApiResponse<Spouse>>(`/spouses/${id}/`, data);
    return response.data.data;
  },

  /**
   * Delete a spouse
   */
  async deleteSpouse(id: string): Promise<void> {
    await api.delete(`/spouses/${id}/`);
  }
};
