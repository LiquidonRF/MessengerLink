export interface PaginationResult<T> {
    /** Current page items. */
    items: T[];
    /** Current page (1-based). */
    page: number;
    /** Total page count (>= 1). */
    pageCount: number;
    /** Total items count. */
    total: number;
}

export interface PaginationParams {
    /** Clumped page (1-based). */
    page: number;
    /** Total page count (>= 1). */
    pageCount: number;
    /** OFFSET for Prisma (skip). */
    skip: number;
    /** LIMIT for Prisma (take). */
    take: number;
}

export function calcPagination(total: number, requestedPage: number, pageSize: number): PaginationParams {
    const pageCount = Math.max(1, Math.ceil(total / Math.max(1, pageSize)));
    const requested = Math.trunc(requestedPage) || 1;
    const page = Math.min(Math.max(1, requested), pageCount);

    return {
        page,
        pageCount,
        skip: (page - 1) * pageSize,
        take: pageSize
    };
}