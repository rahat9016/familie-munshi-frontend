"use client";

import { newTeamwearOrderNumber, placeTeamwearOrder } from "@/src/components/home/TeamwearOrders/hooks/useTeamwearOrders";
import { LAST_TEAMWEAR_ORDER_KEY, styleSkuOf, teamwearLines } from "@/src/components/home/TeamwearOrders/utils/teamwearFromCart";
import { placeShopOrder } from "@/src/components/home/MyOrders/hooks/useShopOrders";
import { usePublishedStyles } from "@/src/hooks/usePublishedStyles";
import { clearCart, couponAmount, removeCoupon } from "@/src/lib/redux/features/cart/cartSlice";
import { goldenDrawActions } from "@/src/components/home/GoldenDraw/hooks/useGoldenDrawStore";
import { checkCode } from "@/src/components/home/GoldenDraw/utils/goldenDraw";
import { useAppDispatch, useAppSelector } from "@/src/lib/redux/hooks";
import { PaymentMethod } from "@/src/types/ecommerce/order";
import { yupResolver } from "@hookform/resolvers/yup";
import { useRouter } from "next/navigation";
import { useEffect, useRef } from "react";
import {
  FaApplePay,
  FaGooglePay,
  FaMoneyBillWave,
  FaPaypal,
  FaRegCreditCard,
  FaStripe,
} from "react-icons/fa6";
import { SiKlarna } from "react-icons/si";
import { FormProvider, useForm } from "react-hook-form";
import { toast } from "react-toastify";
import CheckoutForm from "./Form/CheckoutForm";
import { CheckoutFormValues, checkoutSchema } from "./Schema/checkoutSchema";
import { PaymentOption } from "./types";

const paymentMethods: PaymentOption[] = [
  { id: PaymentMethod.CARD, label: "Credit / Debit Card", description: "Visa, Mastercard, Amex", icon: <FaRegCreditCard size={24} />, color: "#1d4ed8" },
  { id: PaymentMethod.PAYPAL, label: "PayPal", description: "Pay with your PayPal balance", icon: <FaPaypal size={24} />, color: "#003087" },
  { id: PaymentMethod.APPLE_PAY, label: "Apple Pay", description: "Fast & secure checkout", icon: <FaApplePay size={30} />, color: "#000000" },
  { id: PaymentMethod.GOOGLE_PAY, label: "Google Pay", description: "Fast & secure checkout", icon: <FaGooglePay size={30} />, color: "#000000" },
  { id: PaymentMethod.KLARNA, label: "Klarna", description: "Pay in 3 interest-free", icon: <SiKlarna size={24} />, color: "#ffb3c7" },
  { id: PaymentMethod.STRIPE, label: "Stripe", description: "Card via Stripe", icon: <FaStripe size={32} />, color: "#635bff" },
  { id: PaymentMethod.COD, label: "Cash on Delivery", description: "Pay when you receive", icon: <FaMoneyBillWave size={24} />, color: "#16a34a" },
];

export default function CheckoutPage() {
  const dispatch = useAppDispatch();
  const router = useRouter();
  const cart = useAppSelector((state) => state.cart);
  const { items, couponCode, couponPercent } = cart;
  const user = useAppSelector((state) => state.auth.userInformation);
  const colorways = useAppSelector((state) => state.colorway.items);
  const { styles } = usePublishedStyles();
  const lines = teamwearLines(items, styles, colorways);
  const teamwear = lines.length > 0;

  const methods = useForm<CheckoutFormValues>({
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    resolver: yupResolver(checkoutSchema) as any,
    defaultValues: {
      lastName: "",
      firstName: "",
      phone: "",
      email: "",
      country: "",
      addressLine1: "",
      addressLine2: "",
      postalCode: "",
      city: "",
      isTeamwear: false,
      targetDate: "",
      warehouseLocation: "",
      paymentMethod: PaymentMethod.COD,
    },
  });

  useEffect(() => {
    methods.setValue("isTeamwear", teamwear);
  }, [methods, teamwear]);

  // Logged in: take name, email and phone from the account (fields still editable).
  useEffect(() => {
    const fill = (name: "firstName" | "lastName" | "email" | "phone", value?: string | null) => {
      if (value && !methods.getValues(name)) methods.setValue(name, value);
    };
    fill("firstName", user.firstName);
    fill("lastName", user.lastName);
    fill("email", user.email);
    fill("phone", user.phone);
  }, [methods, user.firstName, user.lastName, user.email, user.phone]);

  // Redirect to cart if empty — not when the bag was just emptied by placing the order.
  const placed = useRef(false);
  useEffect(() => {
    if (items.length === 0 && !placed.current) router.replace("/cart");
  }, [items.length, router]);

  const subtotal = items.reduce((sum, item) => sum + item.price * item.quantity, 0);
  const shippingCost = 0;
  const couponDiscount = couponAmount(cart, subtotal);
  const total = Math.max(0, subtotal - couponDiscount + shippingCost);

  const { isSubmitting } = methods.formState;

  const onSubmit = async (values: CheckoutFormValues) => {
    // A Golden Draw code must still be valid when the order is paid.
    const golden = couponPercent && couponCode ? checkCode(goldenDrawActions.getCodes(), couponCode) : null;
    if (golden && !golden.ok) {
      dispatch(removeCoupon());
      toast.error(golden.reason === "used" ? "Your Golden Draw code was already used." : "Your Golden Draw code has expired.");
      return;
    }

    // Simulate order processing
    await new Promise((resolve) => setTimeout(resolve, 1500));

    if (values.paymentMethod === PaymentMethod.COD) {
      if (teamwear) {
        // Custom-Teamwear: the order becomes a Supplier PO in each style (Sourcing → Orders).
        const number = newTeamwearOrderNumber();
        await placeTeamwearOrder({
          number,
          createdAt: new Date().toISOString(),
          status: "PLACED",
          targetDate: values.targetDate,
          customer: {
            name: [values.firstName, values.lastName].filter(Boolean).join(" "),
            recipientAddress: [values.addressLine1, values.addressLine2, [values.postalCode, values.city].filter(Boolean).join(" "), values.country]
              .filter(Boolean)
              .join(", "),
            warehouseLocation: values.warehouseLocation,
            contactNumber: values.phone,
            email: values.email,
          },
          lines,
        });
        sessionStorage.setItem(LAST_TEAMWEAR_ORDER_KEY, number);
      } else {
        // Shop order: My Orders, and the Store chart of the branch holding the pieces.
        placeShopOrder({
          items: items.map((i) => ({
            productId: i.productId,
            variantId: i.variantId,
            name: i.name,
            image: i.image,
            price: i.price,
            originalPrice: i.compareAtPrice,
            quantity: i.quantity,
            variantName: i.variantName,
            attributes: i.selectedAttributes,
          })),
          lines: items.map((i) => {
            const sku = styleSkuOf(i, styles, colorways);
            return { articleId: sku?.articleId ?? "", colorway: sku?.colorway ?? "", size: sku?.size ?? "", qty: i.quantity, picked: 0 };
          }),
          shippingAddress: {
            firstName: values.firstName,
            lastName: values.lastName,
            phone: values.phone,
            email: values.email,
            addressLine1: values.addressLine1,
            addressLine2: values.addressLine2,
            city: values.city,
            district: values.city,
            division: values.country,
            postalCode: values.postalCode,
          },
          shippingMethod: "Standard",
          shippingCost,
          paymentMethod: PaymentMethod.COD,
          subtotal,
          discount: couponDiscount,
          tax: 0,
          total,
          couponCode: couponCode ?? undefined,
        });
      }
      placed.current = true;
      // One payment per Golden Draw code.
      if (golden?.ok && couponCode) goldenDrawActions.redeem(couponCode);
      dispatch(clearCart());
      router.push("/checkout/success");
    } else {
      toast.info(
        `${paymentMethods.find((m) => m.id === values.paymentMethod)?.label} payment gateway coming soon!`
      );
    }
  };

  if (items.length === 0) return null;

  return (
    <div className="container px-4 sm:px-6 lg:px-8">
      <div className="py-4 sm:py-6 lg:py-8 pb-20 lg:pb-16">
        <h1 className="text-lg sm:text-xl lg:text-2xl font-bold text-foreground mb-4 sm:mb-6">
          Checkout
        </h1>

        <FormProvider {...methods}>
          <CheckoutForm
            items={items}
            subtotal={subtotal}
            couponDiscount={couponDiscount}
            total={total}
            paymentMethods={paymentMethods}
            isPending={isSubmitting}
            teamwear={teamwear}
            onSubmit={onSubmit}
          />
        </FormProvider>
      </div>
    </div>
  );
}
