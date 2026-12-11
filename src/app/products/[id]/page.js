import { notFound } from "next/navigation";

import { checkAuth } from "@/utils/checkAuth";
import customFetch from "@/utils/fetch.util";

import ProductView from "./ProductView";

// Metadata function to dynamically set the title
export async function generateMetadata({ params, searchParams }) {
  const reqProduct = await customFetch(
    `/products/${params.id}?region=${searchParams.region}`
  );
  const product = await reqProduct.json();

  if (!product.name) {
    return notFound();
  }

  const formatDescription = (str) => {
    return (str || "")
      .replace(/<\/?ul>/g, "")
      .replace(/<li>/g, "")
      .replace(/<\/li>/g, ", ")
      .replace(/<[^>]*>/g, " ")
      .replace(/\s+/g, " ")
      .replace(/^, |, $/g, "")
      .trim();
  };

  const image = product.images && product.images[0] ? product.images[0].url : null;

  return {
    title: product.name,
    description: formatDescription(product.description),
    keywords: product.keywords,
    openGraph: {
      title: product.name,
      description: formatDescription(product.description),
      images: image
        ? [
            {
              url: image,
              width: 800,
              height: 600,
              alt: product.name,
            },
          ]
        : [],
    },
    twitter: {
      card: "summary_large_image",
      title: product.name,
      description: formatDescription(product.description),
      image,
    },
  };
}

const fetchProductDetails = async (id, region) => {
  const response = await customFetch(`/products/${id}?region=${region}`);
  if (!response.ok) {
    throw new Error("Failed to fetch product details");
  }
  return response.json();
};

// For the categories menu. The page still works without it, so a failure
// just leaves the menu out.
const fetchCategories = async () => {
  try {
    const response = await customFetch("/categories");
    if (!response.ok) {
      return [];
    }
    const categories = await response.json();
    return Array.isArray(categories) ? categories : [];
  } catch (error) {
    return [];
  }
};

const ProductDetails = async ({ params, searchParams }) => {
  const isAuthenticated = checkAuth();
  const [product, categories] = await Promise.all([
    fetchProductDetails(params.id, searchParams.region),
    fetchCategories(),
  ]);
  if (!product.name) {
    return notFound();
  }

  return (
    <ProductView
      product={product}
      categories={categories}
      isAuthenticated={isAuthenticated}
    />
  );
};

export default ProductDetails;
