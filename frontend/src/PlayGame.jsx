import { useState, useEffect } from "react";
import Navbar from "./Navbar";
import GameHistory from "./GameHistory";
import "./PlayGame.css";

export default function GamePage() {
    const [time, setTime] = useState(30);
    const [showModal, setShowModal] = useState(false);
    const [betType, setBetType] = useState("");
    const [betValue, setBetValue] = useState("");
    const [amount, setAmount] = useState(1);
    const [multiplier, setMultiplier] = useState(1);
    const [balance, setBalance] = useState(0);
    const [refreshKey, setRefreshKey] = useState(0);
    const [hasBetThisRound, setHasBetThisRound] = useState(false);

    const totalAmount = amount * multiplier;
    const [resultPopup, setResultPopup] = useState(null);

    /* ---------------- STATE ---------------- */
    const [lastBetResult, setLastBetResult] = useState(null);
    const [showResultPopup, setShowResultPopup] = useState(false);


    /* ---------------- WALLET ---------------- */
    useEffect(() => {
        fetch("http://127.0.0.1:8000/api/accounts/wallet/", {
            headers: { Authorization: `Bearer ${localStorage.getItem("token")}` },
        })
            .then((res) => res.json())
            .then((data) => setBalance(data.balance))
            .catch(() => { });
    }, []);

    /* ---------------- TIMER + GAME ROUND ---------------- */
  
    useEffect(() => {
        const runGame = async () => {
            try {
                // 1️⃣ Run the game every round
                await fetch("http://127.0.0.1:8000/api/accounts/run-game/", {
                    method: "POST",
                    headers: {
                        "Content-Type": "application/json",
                        Authorization: `Bearer ${localStorage.getItem("token")}`,
                    },
                });

                // 2️⃣ If user placed a bet, fetch last bet result and show popup
                if (hasBetThisRound) {
                    const res = await fetch("http://127.0.0.1:8000/api/accounts/last-bet/", {
                        headers: {
                            Authorization: `Bearer ${localStorage.getItem("token")}`,
                        },
                    });
                    const data = await res.json();
                    setLastBetResult(data);
                    setShowResultPopup(true);
                    setHasBetThisRound(false);
                }

                // 🔁 Refresh balance or other data if needed
                setRefreshKey((prev) => prev + 1);

            } catch (err) {
                console.error(err);
            }
        };

        const timer = setInterval(() => {
            setTime((prev) => {
                if (prev === 1) {
                    runGame(); // run the game at end of round
                    return 30; // reset timer
                }
                return prev - 1;
            });
        }, 1000);

        return () => clearInterval(timer);
    }, [hasBetThisRound]);

    /* ---------------- PLACE BET ---------------- */
    const placeBet = async () => {
        if (time <= 10) {
            alert("Betting is closed for this round!");
            return;
        }

        try {
            const res = await fetch("http://127.0.0.1:8000/api/accounts/bet/", {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                    Authorization: `Bearer ${localStorage.getItem("token")}`,
                },
                body: JSON.stringify({
                    bet_type: betType.toLowerCase(),
                    bet_value: String(betValue).toLowerCase(),
                    amount,
                    multiplier,
                }),
            });

            const data = await res.json();

            if (!res.ok) {
                alert(data.error || "Bet failed");
                return;
            }

            setBalance(data.balance);
            setHasBetThisRound(true);
            setShowModal(false);
        } catch (err) {
            alert("Server error");
        }
    };

    /* ---------------- RESULT POPUP ---------------- */
    useEffect(() => {
        if (showResultPopup && lastBetResult) {
            // Show popup for 5 seconds
            const timeout = setTimeout(() => {
                setShowResultPopup(false);
                setLastBetResult(null);
            }, 5000);

            return () => clearTimeout(timeout);
        }
    }, [showResultPopup, lastBetResult]);

    return (
        <>
            <Navbar />

            {/* 🔁 key forces React refresh */}
            <div key={refreshKey} className="min-vh-100 d-flex justify-content-center">
                <div
                    className="container px-2 rounded-4 container-body"
                    style={{ maxWidth: "420px" }}
                >
                    {/* WALLET */}
                    <div className="card rounded-4 shadow mb-3 mt-3">
                        <div className="card-body text-center">
                            <h4 className="fw-bold">₹{balance}.00</h4>
                            <p className="text-muted">Wallet balance</p>
                        </div>
                    </div>

                    {/* TIMER */}
                    <div className="card rounded-4 mb-3">
                        <div className="card-body d-flex justify-content-between">
                            <span>Win Go 30s</span>
                            <b>00:{time.toString().padStart(2, "0")}</b>
                        </div>
                    </div>

                    {/* COLORS */}
                    {/* COLORS */}
                    <div className="row g-2 mb-3">
                        {[
                            { name: "Green", class: "success", mul: 2 },
                            { name: "Violet", class: "secondary", mul: 4.5 },
                            { name: "Red", class: "danger", mul: 2 },
                        ].map((c) => (
                            <div className="col-4" key={c.name}>
                                <button
                                    className={`btn btn-${c.class} w-100 py-3 fw-bold ${time <= 10 ? "opacity-50" : ""}`}
                                    disabled={time <= 10} // disable in last 10s
                                    onClick={() => {
                                        setBetType("Color");
                                        setBetValue(c.name);
                                        setMultiplier(c.mul);
                                        setAmount(1);
                                        setShowModal(true);
                                    }}
                                >
                                    {c.name} ×{c.mul}
                                </button>
                            </div>
                        ))}
                    </div>

                    {/* NUMBERS */}
                    <div className="card rounded-4 mb-3">
                        <div className="card-body">
                            <h6 className="text-center">Numbers X9</h6>
                            <div className="row g-2 text-center">
                                {[0, 1, 2, 3, 4, 5, 6, 7, 8, 9].map((n) => {
                                    let btn = "secondary";
                                    if ([1, 3, 7, 9].includes(n)) btn = "success";
                                    if ([2, 4, 6, 8].includes(n)) btn = "danger";

                                    return (
                                        <div className="col-2" key={n}>
                                            <button
                                                className={`btn btn-${btn} rounded-circle fw-bold w-100 ${time <= 10 ? "opacity-50" : ""}`}
                                                style={{ aspectRatio: "1/1" }}
                                                disabled={time <= 10} // disable in last 10s
                                                onClick={() => {
                                                    setBetType("Number");
                                                    setBetValue(n);
                                                    setMultiplier(9);
                                                    setAmount(1);
                                                    setShowModal(true);
                                                }}
                                            >
                                                {n}
                                            </button>
                                        </div>
                                    );
                                })}
                            </div>
                        </div>
                    </div>

                    {/* BIG SMALL */}
                    <div className="row g-0 mb-4 rounded-4 overflow-hidden">
                        {["Big", "Small"].map((v, i) => (
                            <div className="col-6" key={v}>
                                <button
                                    className={`btn ${i === 0 ? "btn-warning" : "btn-primary"} w-100 py-3 fw-bold ${time <= 10 ? "opacity-50" : ""}`}
                                    disabled={time <= 10} // disable in last 10s
                                    onClick={() => {
                                        setBetType("Size");
                                        setBetValue(v);
                                        setMultiplier(2);
                                        setAmount(1);
                                        setShowModal(true);
                                    }}
                                >
                                    {v} ×2
                                </button>
                            </div>
                        ))}
                    </div>


                    {/* GAME HISTORY */}
                    <GameHistory refreshKey={refreshKey} />
                </div>
            </div>

            {/* MODAL */}
            {showModal && (
                <div className="modal fade show d-block" style={{ background: "rgba(0,0,0,0.6)" }}>
                    <div className="modal-dialog modal-dialog-centered">
                        <div
                            className="modal-content rounded-4 overflow-hidden"
                            style={{ padding: "1rem" }}
                        >
                            <div className="bg-success text-white text-center p-3">
                                <h5>WinGo 30 Second</h5>
                                <small>
                                    Select {betType} : <b>{betValue}</b>
                                </small>
                            </div>

                            <div className="modal-body">
                                {/* AMOUNT */}
                                <label className="fw-bold">Quantity</label>
                                <div className="d-flex gap-2 my-2">
                                    <button
                                        className="btn btn-success"
                                        onClick={() => setAmount(Math.max(1, amount - 1))}
                                    >
                                        -
                                    </button>
                                    <input
                                        className="form-control text-center"
                                        value={amount}
                                        readOnly
                                        style={{ width: "70px" }}
                                    />
                                    <button
                                        className="btn btn-success"
                                        onClick={() => setAmount(amount + 1)}
                                    >
                                        +
                                    </button>
                                </div>

                                {/* MULTIPLIER */}
                                <div className="d-flex gap-2 flex-wrap mt-3">
                                    {[1, 5, 10, 20, 50, 100].map((x) => (
                                        <button
                                            key={x}
                                            className={`btn btn-sm ${multiplier === x ? "btn-success" : "btn-outline-success"}`}
                                            onClick={() => setMultiplier(x)}
                                        >
                                            X{x}
                                        </button>
                                    ))}
                                </div>
                            </div>

                            <div className="d-flex">
                                <button
                                    className="btn btn-dark w-50"
                                    onClick={() => setShowModal(false)}
                                >
                                    Cancel
                                </button>
                                <button className="btn btn-success w-50" onClick={placeBet}>
                                    Total ₹{totalAmount}
                                </button>
                            </div>
                        </div>
                    </div>
                </div>
            )}

            {resultPopup && (
                <div className="modal fade show d-block" style={{ background: "rgba(0,0,0,0.7)" }}>
                    <div className="modal-dialog modal-dialog-centered">
                        <div className="modal-content text-center p-4 rounded-4">

                            {resultPopup.status === "WIN" ? (
                                <>
                                    <h2 className="text-success">🎉 YOU WIN</h2>
                                    <h4>₹{resultPopup.win_amount}</h4>
                                </>
                            ) : (
                                <>
                                    <h2 className="text-danger">😞 YOU LOSE</h2>
                                    <p>Better luck next round</p>
                                </>
                            )}

                            <button
                                className="btn btn-dark mt-3"
                                onClick={() => setResultPopup(null)}
                            >
                                Close
                            </button>
                        </div>
                    </div>
                </div>
            )}

        </>
    );
}
