// ============================================================
// TAROMBO DIGITAL — TypeScript Interfaces & Types
// ============================================================

// ── Auth ──────────────────────────────────────────────────
export interface User {
  id: string;
  name: string;
  email: string;
  created_at?: string;
  updated_at?: string;
}

export interface LoginRequest {
  email: string;
  password: string;
}

export interface RegisterRequest {
  name: string;
  email: string;
  password: string;
}

export interface AuthResponse {
  token: string;
  user?: User;
}

// ── API Standard Response Wrapper ──────────────────────────
export interface ApiResponse<T> {
  success: boolean;
  message: string;
  data: T;
}

export interface PaginatedResponse<T> {
  success: boolean;
  message: string;
  data: T[];
  pagination: {
    page: number;
    limit: number;
    total: number;
    total_pages: number;
  };
}

// ── Person ─────────────────────────────────────────────────
export type Gender = 'male' | 'female';

export interface Person {
  id: string;
  name: string;
  marga: string;
  gender: Gender;
  generation?: number;
  child_order?: number | null;
  birth_date?: string | null;
  birth_place?: string | null;
  death_date?: string | null;
  notes?: string | null;
  father_id?: string | null;
  mother_id?: string | null;
  father?: Person | null;
  mother?: Person | null;
  spouses?: Spouse[];
  children?: Person[];
  created_at?: string;
  updated_at?: string;
}

export interface CreatePersonRequest {
  name: string;
  marga: string;
  gender: Gender;
  generation?: number | null;
  child_order?: number | null;
  birth_date?: string | null;
  birth_place?: string | null;
  death_date?: string | null;
  notes?: string | null;
  father_id?: string | null;
  mother_id?: string | null;
}

// ── Spouse ─────────────────────────────────────────────────
export interface Spouse {
  id: string;
  name: string;
  marga: string;
  gender: Gender;
  birth_date?: string | null;
  death_date?: string | null;
  notes?: string | null;
  married_at?: string | null;
  created_at?: string;
  updated_at?: string;
}

export interface CreateSpouseRequest {
  name: string;
  marga: string;
  gender: Gender;
  birth_date?: string | null;
  death_date?: string | null;
  notes?: string | null;
}

export interface LinkSpouseRequest {
  spouse_id: string;
  married_at?: string | null;
}

// ── Family Tree ────────────────────────────────────────────
export interface FamilyTreeData {
  person: Person;
  children?: FamilyTreeData[];
}

// ── Query Params ───────────────────────────────────────────
export interface ListQueryParams {
  page?: number;
  limit?: number;
  name?: string;
  marga?: string;
}
