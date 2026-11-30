import { createApi, fetchBaseQuery } from '@reduxjs/toolkit/query/react';
import type {
  BookingRequest,
  Category,
  PaginatedResponse,
  Resource,
  ResourceQueryParams,
  SummaryDto,
} from '../shared/types/domain';

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL ?? 'http://127.0.0.1:4000/api';

export const workshopApi = createApi({
  reducerPath: 'workshopApi',
  baseQuery: fetchBaseQuery({ baseUrl: API_BASE_URL }),
  tagTypes: ['Resource', 'Request', 'Summary', 'Category'],
  endpoints: (builder) => ({
    getCategories: builder.query<{ items: Category[] }, void>({
      query: () => '/categories',
      providesTags: ['Category'],
    }),
    getSummary: builder.query<SummaryDto, void>({
      query: () => '/summary',
      providesTags: ['Summary'],
    }),
    getResources: builder.query<PaginatedResponse<Resource>, ResourceQueryParams>({
      query: (params) => {
        const search = new URLSearchParams();
        Object.entries(params).forEach(([k, v]) => {
          if (v !== undefined && v !== '') search.set(k, String(v));
        });
        return `/resources?${search.toString()}`;
      },
      providesTags: (result) =>
        result
          ? [
              ...result.items.map(({ id }) => ({ type: 'Resource' as const, id })),
              { type: 'Resource', id: 'LIST' },
            ]
          : [{ type: 'Resource', id: 'LIST' }],
    }),
    getResourceById: builder.query<Resource, string>({
      query: (id) => `/resources/${id}`,
      providesTags: (_res, _err, id) => [{ type: 'Resource', id }],
    }),
    createResource: builder.mutation<Resource, Omit<Resource, 'id' | 'version'>>({
      query: (body) => ({
        url: '/resources',
        method: 'POST',
        headers: { 'X-Demo-Role': 'editor' },
        body,
      }),
      invalidatesTags: [{ type: 'Resource', id: 'LIST' }, 'Summary'],
    }),
    updateResource: builder.mutation<
      Resource,
      { id: string; expectedVersion: number; patch: Partial<Omit<Resource, 'id' | 'version'>> }
    >({
      query: ({ id, expectedVersion, patch }) => ({
        url: `/resources/${id}`,
        method: 'PATCH',
        headers: { 'X-Demo-Role': 'editor' },
        body: { expectedVersion, ...patch },
      }),
      invalidatesTags: (_res, _err, { id }) => [
        { type: 'Resource', id },
        { type: 'Resource', id: 'LIST' },
        'Summary',
      ],
    }),
    archiveResource: builder.mutation<Resource, string>({
      query: (id) => ({
        url: `/resources/${id}`,
        method: 'DELETE',
        headers: { 'X-Demo-Role': 'editor' },
      }),
      invalidatesTags: (_res, _err, id) => [
        { type: 'Resource', id },
        { type: 'Resource', id: 'LIST' },
        'Summary',
      ],
    }),
    getRequests: builder.query<PaginatedResponse<BookingRequest>, { status?: string; page?: number; pageSize?: number }>({
      query: (params) => {
        const search = new URLSearchParams();
        Object.entries(params).forEach(([k, v]) => {
          if (v !== undefined && v !== '') search.set(k, String(v));
        });
        return `/requests?${search.toString()}`;
      },
      providesTags: (result) =>
        result
          ? [
              ...result.items.map(({ id }) => ({ type: 'Request' as const, id })),
              { type: 'Request', id: 'LIST' },
            ]
          : [{ type: 'Request', id: 'LIST' }],
    }),
    getRequestById: builder.query<BookingRequest, string>({
      query: (id) => `/requests/${id}`,
      providesTags: (_res, _err, id) => [{ type: 'Request', id }],
    }),
    createBookingRequest: builder.mutation<
      BookingRequest,
      { resourceId: string; quantity: number; customerCode: string; idempotencyKey: string }
    >({
      query: ({ idempotencyKey, ...body }) => ({
        url: '/requests',
        method: 'POST',
        headers: { 'Idempotency-Key': idempotencyKey },
        body,
      }),
      invalidatesTags: (_res, _err, { resourceId }) => [
        { type: 'Resource', id: resourceId },
        { type: 'Resource', id: 'LIST' },
        { type: 'Request', id: 'LIST' },
        'Summary',
      ],
    }),
    cancelBookingRequest: builder.mutation<BookingRequest, { id: string; resourceId: string }>({
      query: ({ id }) => ({
        url: `/requests/${id}/cancel`,
        method: 'POST',
        body: {},
      }),
      invalidatesTags: (_res, _err, { id, resourceId }) => [
        { type: 'Request', id },
        { type: 'Request', id: 'LIST' },
        { type: 'Resource', id: resourceId },
        { type: 'Resource', id: 'LIST' },
        'Summary',
      ],
    }),
  }),
});

export const {
  useGetCategoriesQuery,
  useGetSummaryQuery,
  useGetResourcesQuery,
  useGetResourceByIdQuery,
  useCreateResourceMutation,
  useUpdateResourceMutation,
  useArchiveResourceMutation,
  useGetRequestsQuery,
  useGetRequestByIdQuery,
  useCreateBookingRequestMutation,
  useCancelBookingRequestMutation,
} = workshopApi;
