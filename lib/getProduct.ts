import { connectDB } from "@/lib/db";
import Product from "@/models/Product.model";
import { TProduct } from "@/types";
import { cache } from "react";

export const getProduct = cache(async (slug: string): Promise<TProduct | null> => {
    await connectDB();

    const product = await Product.findOne({
        slug: slug.toLowerCase(),
        isActive: true,
    }).lean();

    if (!product) {
        return null;
    }

    return JSON.parse(JSON.stringify(product)) as TProduct;
});
