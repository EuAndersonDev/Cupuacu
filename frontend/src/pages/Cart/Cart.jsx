import { useState, useEffect } from "react";
import api from "../../services/api";
import Header from "../../components/Header";
import {
    Container,
    Title,
    Table,
    TableRow,
    TableCell,
    ButtonContainer,
    RemoveButton,
    CheckoutButton,
} from "../../styles/CartStyles";
import Footer from "../../components/Footer";
import Swal from "sweetalert2";

function Cart() {
    const [cartItems, setCartItems] = useState([]);

    useEffect(() => {
        const fetchCartItems = async () => {
            // O usuário é identificado pelo token JWT no backend
            if (!sessionStorage.getItem("authToken")) {
                Swal.fire({
                    title: "Erro!",
                    text: "Faça login para ver seu carrinho.",
                    icon: "error",
                    confirmButtonText: "OK",
                });
                return;
            }

            try {
                const response = await api.get("/cart/items");

                setCartItems(response.data);
            } catch (error) {
                console.error("Erro ao buscar itens do carrinho:", error);
                Swal.fire({
                    title: "Erro!",
                    text: "Ocorreu um erro ao carregar os itens do carrinho.",
                    icon: "error",
                    confirmButtonText: "OK",
                });
            }
        };

        fetchCartItems();
    }, []);

    const handleCheckout = () => {
        // Add your checkout logic here
        Swal.fire({
            title: "Compra Finalizada!",
            text: "Sua compra foi realizada com sucesso.",
            icon: "success",
            confirmButtonText: "OK",
        });
    };

    const handleRemoveItem = async (itemId) => {
        try {
            await api.delete(`/cart/items/${itemId}`);
            setCartItems((prevItems) =>
                prevItems.filter((item) => item.id !== itemId)
            );
            Swal.fire({
                title: "Removido!",
                text: "Item removido do carrinho.",
                icon: "success",
                confirmButtonText: "OK",
            });
        } catch (error) {
            console.error("Erro ao remover item do carrinho:", error);
            Swal.fire({
                title: "Erro!",
                text: "Ocorreu um erro ao remover o item do carrinho.",
                icon: "error",
                confirmButtonText: "OK",
            });
        }
    };
    return (
        <>
            <Header />
            <Container>
                <Title>Meu Carrinho</Title>
                <Table>
                    <thead>
                        <tr>
                            <th>Produto</th>
                            <th>Quantidade</th>
                            <th>Preço</th>
                            <th>Total</th>
                            <th>Ações</th>
                        </tr>
                    </thead>
                    <tbody>
                        {cartItems.map((item) => (
                            <TableRow key={item.id}>
                                <TableCell>{item.product_name}</TableCell>
                                <TableCell>{item.quantity}</TableCell>
                                <TableCell>R${Number(item.price).toFixed(2)}</TableCell>
                                <TableCell>
                                    R${(Number(item.price) * item.quantity).toFixed(2)}
                                </TableCell>
                                <TableCell>
                                    <ButtonContainer>
                                        <RemoveButton
                                            onClick={() =>
                                                handleRemoveItem(item.id)
                                            }
                                        >
                                            Remover
                                        </RemoveButton>
                                    </ButtonContainer>
                                </TableCell>
                            </TableRow>
                        ))}
                    </tbody>
                </Table>
                <CheckoutButton onClick={handleCheckout}>
                    Finalizar Compra
                </CheckoutButton>
            </Container>
            <Footer />
        </>
    );
}

export default Cart;
