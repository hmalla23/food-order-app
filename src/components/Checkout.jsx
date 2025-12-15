import { useContext, useActionState } from 'react';
import Modal from './UI/Modal.jsx';
import CartContext from '../store/CartContext.jsx';
import { currencyFormatter } from '../util/formatting.js';
import Input from './UI/Input.jsx';
import Button from './UI/Button.jsx';
import UserProgressContext from '../store/UserProgressContext.jsx';
import useHttp from '../useHttp.js';

const requestConfig = {
    method: 'POST',
    headers: {
        'Content-Type': 'application/json',
    }
}

export default function Checkout() {
    const cartCtx = useContext(CartContext);
    const userProgressCtx = useContext(UserProgressContext);

    const { 
        data,
        error, 
        sendRequest, 
        clearData 
    } = useHttp('http://localhost:3000/orders', requestConfig);

    const cartTotal = cartCtx.items.reduce(
        (totalPrice, item) => totalPrice + item.quantity * item.price,
        0
    );

    function handleCloseCheckout() {
        userProgressCtx.hideCheckout();
    }

    function handleFinish(){
        userProgressCtx.hideCheckout();
        cartCtx.clearCart();
        clearData();
    }

    async function checkoutAction(prevState, fd) {
        const customerData = Object.fromEntries(fd.entries());

        await sendRequest(
            JSON.stringify({
                order: {
                    items: cartCtx.items,
                    customer: customerData,
                },
            }),
        );
    }

    const[formState, formAction, isSending]= useActionState(checkoutAction, null)

       let actions = (
        <>
            <Button type="button" onClick={handleCloseCheckout} textOnly>Close</Button>
            <Button>Submit Order</Button>
        </>
    )

    if (isSending) {
        actions = <span>Sending order data...</span>;
    }

    if(data && !error){
        return (
     <Modal open={userProgressCtx.progress === 'checkout'} onClose={handleCloseCheckout}>
            <h2>Success!</h2>
            <p>Your order was submitted successfully.</p>
            <p>We will get back to you with more details over email and sms.</p>
            <p className="model-actions">
                <Button onClick={handleFinish}>Okay</Button>
            </p>
     </Modal>
        );
    }

return (
            <Modal
                className="cart"
                open={userProgressCtx.progress === 'checkout'}
                onClose={handleCloseCheckout}>
                <form action={formAction}>
                    <h2>
                        Checkout
                    </h2>
                    <p>Total Amount: {currencyFormatter.format(cartTotal)}</p>
                    <Input label="Full Name" type="text" id="name" />
                    <Input label="E-Mail Address" type="email" id="email" />
                    <Input label="Street" type="text" id="street" />
                    <div className="control-row">
                        <Input label="Postal Code" type="text" id="postal-code" />
                        <Input label="City" type="text" id="city" />
                    </div>

                    {error && <Error title="Order failed!" message={error} />}

                    <p className="model-actions">
                        {actions}
                    </p>
                </form>
            </Modal>
        );
}