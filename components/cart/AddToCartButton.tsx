'use client'
import { addToCart } from "@/lib/cartApi"
import { useAppDispatch, useAppSelector } from "@/store/hook"
import { selectAuthLoading, selectIsAuthenticated } from "@/store/selectors"
import { setCart } from "@/store/slices/cartSlice"
import { TProduct } from "@/types"
import { Check, Loader2, ShoppingCart, X } from "lucide-react"
import Link from "next/link"
import dynamic from "next/dynamic"
import { useState, useSyncExternalStore } from "react"

const subscribeToHydration = () => () => {}
const getHydrationSnapshot = () => true
const getServerHydrationSnapshot = () => false
const LoginForm = dynamic(() => import("@/components/ui/LoginForm"))


type TProps = {
    product: TProduct,
    quantity?: number
}

export default function AddToCartButton({ product, quantity = 1 }: TProps) {

    const dispatch = useAppDispatch()

    const isAuthenticated = useAppSelector(selectIsAuthenticated)
    const isAuthLoading = useAppSelector(selectAuthLoading)
    const isMounted = useSyncExternalStore(
        subscribeToHydration,
        getHydrationSnapshot,
        getServerHydrationSnapshot,
    )

    const [isAdding, setIsAdding] = useState<boolean>(false)
    const [justAdded, setJustAdded] = useState<boolean>(false)
    const [error, setError] = useState<string | null>("")
    const [isLoginOpen, setIsLoginOpen] = useState(false)


    const outOfStock = product.stock === 0;


    const addProductToCart = async () => {
        setIsAdding(true)
        setError(null)

        try {

            const items = await addToCart(product._id, quantity)
            dispatch(setCart(items))
            setJustAdded(true)

            setTimeout(() => {
                setJustAdded(false)
            }, 2000)



        } catch (err) {
            setError(err instanceof Error ? err.message : "Failed to add to cart")
            console.log(err)
        } finally {
            setIsAdding(false)
        }
    }

    const handleAddToCart = async () => {
        if (isAuthLoading) {
            return
        }

        if (!isAuthenticated) {
            setIsLoginOpen(true)
            return
        }

        await addProductToCart()
    }


    return (
        <div className="flex flex-col gap-2">
            <button onClick={handleAddToCart} disabled={outOfStock || isAdding || (isMounted && isAuthLoading)} className="flex items-center justify-center gap-2 bg-primary hover:bg-primary-dark text-white font-semibold px-6 py-3 rounded-lg transition-colors w-full sm:w-auto disabled:opacity-50 disabled:cursor-not-allowed">
                {
                    outOfStock ?
                        "Out of Stock"
                        : isAdding ? <><Loader2 size={18} /> Adding...</>
                            : justAdded ? <><Check size={18} /> Added</>
                                : <><ShoppingCart size={18} /> Add to cart</>
                }
            </button>

            {error && <p className="text-sm text-error">{error}</p>}

            {isLoginOpen && (
                <div
                    className="fixed inset-0 z-[60] flex items-center justify-center bg-black/50 px-4"
                    onClick={(event) => {
                        if (event.target === event.currentTarget) {
                            setIsLoginOpen(false)
                        }
                    }}
                >
                    <section
                        role="dialog"
                        aria-modal="true"
                        aria-labelledby="product-login-title"
                        className="relative w-full max-w-md rounded-2xl bg-white p-8 shadow-2xl"
                    >
                        <button
                            type="button"
                            onClick={() => setIsLoginOpen(false)}
                            aria-label="Close login dialog"
                            className="absolute right-4 top-4 text-gray-500 hover:text-gray-900"
                        >
                            <X size={20} />
                        </button>
                        <div className="mb-6 text-center">
                            <h2 id="product-login-title" className="text-2xl font-bold text-gray-900">
                                Sign in to continue
                            </h2>
                            <p className="mt-1 text-sm text-gray-500">
                                Log in to add this product to your cart.
                            </p>
                        </div>
                        <LoginForm
                            onSuccess={() => {
                                setIsLoginOpen(false)
                                void addProductToCart()
                            }}
                        />
                        <p className="mt-6 text-center text-sm text-gray-500">
                            Don&apos;t have an account?{" "}
                            <Link href="/register" className="font-semibold text-primary hover:text-primary-dark">
                                Register
                            </Link>
                        </p>
                    </section>
                </div>
            )}
        </div>
    )
}