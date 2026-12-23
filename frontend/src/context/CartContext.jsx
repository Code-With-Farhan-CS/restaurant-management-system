import { createContext, useContext, useState } from "react";
import { useAuth } from "./AuthContext";

const CartContext = createContext();

export function CartProvider({ children }) {

    const { user } = useAuth();

    return (
        <CartState key={user?.id ?? "guest"}>
            {children}
        </CartState>
    );
}

function CartState({ children }) {

    const [cart, setCart] = useState([]);

    const addToCart = (item) => {

        if (!item.is_available) return;

        setCart(previous => {

            const existingItem = previous.find(
                food => food.id === item.id
            );

            if (existingItem) {

                return previous.map(food =>
                    food.id === item.id
                        ? {
                            ...food,
                            quantity: Math.min(
                                food.quantity + 1,
                                100
                            )
                        }
                        : food
                );
            }

            if (previous.length >= 50) {
                return previous;
            }

            return [
                ...previous,
                { ...item, quantity: 1 }
            ];
        });
    };

    const increaseQuantity = (id) => {

        setCart(previous =>
            previous.map(item =>
                item.id === id
                    ? {
                        ...item,
                        quantity: Math.min(item.quantity + 1, 100)
                    }
                    : item
            )
        );
    };

    const decreaseQuantity = (id) => {

        setCart(previous =>
            previous
                .map(item =>
                    item.id === id
                        ? {
                            ...item,
                            quantity: item.quantity - 1
                        }
                        : item
                )
                .filter(item => item.quantity > 0)
        );
    };

    const removeFromCart = (id) => {

        setCart(previous =>
            previous.filter(item => item.id !== id)
        );
    };

    const clearCart = () => {
        setCart([]);
    };

    const totalQuantity = cart.reduce(
        (total, item) => total + item.quantity,
        0
    );

    const totalAmount = cart.reduce(
        (total, item) =>
            total + Number(item.price) * item.quantity,
        0
    );

    return (
        <CartContext.Provider
            value={{
                cart,
                addToCart,
                increaseQuantity,
                decreaseQuantity,
                removeFromCart,
                clearCart,
                totalQuantity,
                totalAmount
            }}
        >
            {children}
        </CartContext.Provider>
    );
}

// eslint-disable-next-line react-refresh/only-export-components
export function useCart() {
    return useContext(CartContext);
}