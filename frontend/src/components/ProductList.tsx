import { useQuery } from '@tanstack/react-query';
import { productApi } from '../services/api';
import type { Product } from '../types';

const ProductList = () => {
  const {
    data: products,
    isLoading,
    error,
    refetch,
  } = useQuery({
    queryKey: ['products'],
    queryFn: productApi.getAll,
  });

  if (isLoading) {
    return (
      <div className="flex items-center justify-center p-8">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
        <span className="ml-2 text-muted-foreground">Loading products...</span>
      </div>
    );
  }

  if (error) {
    return (
      <div className="p-6 bg-destructive/10 border border-destructive/20 rounded-lg">
        <h3 className="text-lg font-semibold text-destructive mb-2">
          Error Loading Products
        </h3>
        <p className="text-destructive/80 mb-4">
          {error instanceof Error
            ? error.message
            : 'An unexpected error occurred'}
        </p>
        <button
          onClick={() => refetch()}
          className="px-4 py-2 bg-destructive text-destructive-foreground rounded-md hover:bg-destructive/90 transition-colors"
        >
          Retry
        </button>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h2 className="text-2xl font-bold text-foreground">Products</h2>
        <button
          onClick={() => refetch()}
          className="px-3 py-1 text-sm bg-secondary text-secondary-foreground rounded-md hover:bg-secondary/80 transition-colors"
        >
          Refresh
        </button>
      </div>

      {products && products.length === 0 ? (
        <div className="text-center py-8 text-muted-foreground">
          No products found
        </div>
      ) : (
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {products?.map((product: Product) => (
            <div
              key={product.id}
              className="p-6 bg-card border border-border rounded-lg shadow-sm hover:shadow-md transition-shadow"
            >
              <div className="space-y-3">
                <div className="flex items-start justify-between">
                  <h3 className="text-lg font-semibold text-card-foreground">
                    {product.name}
                  </h3>
                  <span className="text-lg font-bold text-primary">
                    {/* ${product.price?.toFixed(2)} */}
                  </span>
                </div>
                <p className="text-muted-foreground text-sm">
                  {product.description}
                </p>
                <div className="text-xs text-muted-foreground">
                  <p>ID: {product.id}</p>
                  <p>
                    Created: {new Date(product.created_at).toLocaleDateString()}
                  </p>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default ProductList;
