import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { Dot } from "lucide-react";
import { Dispatch, SetStateAction, useEffect, useMemo, useState } from "react";
import { GroupAuctionDetails } from "../../types";
import { toast } from "react-toastify";
import { LiveBidder } from ".";
import { Input } from "@/components/ui/input";
import UsersWithPaddlesSelect from "../ParticipatingUsers/ParticipationUsersSelect";
import { SelectTrigger, SelectValue } from "@/components/ui/select";
import CreateModal from "@/components/common/CreateModal";
import { parseMoneyValue } from "@/utils/money";

const CurrentAuctionCard = ({
  data,
  setBidders,
  lastBidder,
}: {
  data: GroupAuctionDetails;
  setBidders: Dispatch<SetStateAction<LiveBidder[]>>;
  lastBidder?: string;
}) => {
  const [liveLastPrice, setLiveLastPrice] = useState<number>(5000);
  const [amount, setAmount] = useState<number>(0);
  const [showNote, setShowNote] = useState<boolean>(false);
  const [paddle, setPaddle] = useState<string>("");
  const [timer, setTimer] = useState<string>("00:00");
  const currentPrice = useMemo(() => {
    const a: any = data;
    return (
      parseMoneyValue(a?.current_price) ||
      parseMoneyValue(a?.last_price) ||
      parseMoneyValue(a?.opening_price) ||
      0
    );
  }, [data]);

  const displayLastPrice = useMemo(() => {
    return currentPrice && currentPrice > 0 ? currentPrice : 100;
  }, [currentPrice]);

  useEffect(() => {
    setLiveLastPrice(displayLastPrice);
  }, [displayLastPrice]);

  useEffect(() => {
    const end = Date.now() + 10 * 60 * 1000;
    const tick = () => {
      const remaining = Math.max(0, end - Date.now());
      const totalSeconds = Math.floor(remaining / 1000);
      const m = String(Math.floor(totalSeconds / 60)).padStart(2, "0");
      const s = String(totalSeconds % 60).padStart(2, "0");
      setTimer(`${m}:${s}`);
    };
    tick();
    const id = setInterval(tick, 1000);
    return () => clearInterval(id);
  }, []);

  const handleQuickAdd = (v: number) => {
    setAmount((prev) => (Number.isNaN(prev) ? v : prev + v));
  };

  const handleChange = (v: string) => {
    const n = parseMoneyValue(v);
    setAmount(n !== undefined && n >= 0 ? n : 0);
  };

  const placeBid = () => {
    if (!amount || amount <= 0) {
      toast.warning("الرجاء إدخال مبلغ المزايدة أو اختياره أولاً");
      return;
    }
    if (!paddle || paddle.length === 0) {
      toast.warning("الرجاء إدخال رقم المضرب أولاً");
      return;
    }

    if (amount < 500) {
      toast.warning("اقل مزايدة 500");
      return;
    } else if (amount < 1000 && liveLastPrice < 100000) {
      toast.warning("اقل مزايدة 1000");
      return;
    } else if (amount < 5000 && liveLastPrice < 1000000) {
      toast.warning("اقل مزايدة 5000");
      return;
    }
    const next = liveLastPrice + amount;
    setLiveLastPrice(next);
    setBidders((prev) => [
      {
        name: "Admin",
        paddle: paddle,
        amount: next,
      },
      ...prev,
    ]);
    setAmount(0);
    toast.success(`تمت زيادة المزايدة بمبلغ ${amount}، السعر الجديد ${next}`);
  };
  const getQuickBidOptions = (price: number) => {
    if (price < 1000) return [500, 1000, 5000, 10000, 20000];
    if (price < 100000) return [1000, 5000, 10000, 20000];
    return [5000, 10000, 20000];
  };

  return (
    <Card>
      <CardContent className="flex items-start justify-between sm:flex-row flex-col gap-6">
        <div className="flex flex-col justify-start space-y-3 w-full">
          <Label className="text-red-800 text-lg flex items-center gap-2">
            <Dot className="text-red-600" />
            الخيل الحالي على المنصة
          </Label>

          <div className="flex flex-col gap-2">
            <div className="flex gap-2">
              <Label className="text-md">اسم الخيل :</Label>
              <span className="text-brand-500 font-semibold">
                {data.animal_type === "horse" ? "البرق" : "الوضح"}
              </span>
            </div>
            <div className="flex gap-2">
              <Label className="text-md">السلالة :</Label>
              <span className="text-brand-500 font-semibold">عربي اصيل</span>
            </div>
            <div className="flex gap-4 items-center">
              <div className="flex gap-2">
                <Label className="text-xl">آخر سعر :</Label>
                <span className="text-brand-500 text-2xl font-extrabold">
                  {liveLastPrice}
                </span>
              </div>
              <div className="flex gap-2 items-center">
                <Label className="text-xl">اخر مزايدة : </Label>
                <span className="text-brand-500 text-2xl font-extrabold">
                  {lastBidder}
                </span>
              </div>
            </div>
          </div>

          <div className="flex flex-col sm:flex-row gap-3 sm:items-end  w-full">
            <div className="flex-1">
              <Label className="text-md">مبلغ المزايدة</Label>
              <Input
                type="number"
                min={1}
                value={amount || ""}
                onChange={(e) => handleChange(e.target.value)}
                placeholder="أدخل مبلغ المزايدة"
                className="mt-1 w-full px-3 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-brand-500"
              />
            </div>
            <div className="flex-1">
              <Label className="text-md">رقم المضرب </Label>
              <UsersWithPaddlesSelect
                trigger={
                  <SelectTrigger className="mt-1 w-full px-3 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-brand-500">
                    <SelectValue placeholder="" />
                  </SelectTrigger>
                }
                value={paddle}
                setValue={(value) => setPaddle(value)}
                groupId={data.id}
                className="max-h-60"
              />
            </div>

            <div className="flex gap-2 flex-wrap">
              {getQuickBidOptions(liveLastPrice).map((v) => (
                <Button
                  key={v}
                  type="button"
                  variant="secondary"
                  className="bg-gray-100 text-gray-800 hover:bg-gray-200 font-semibold text-lg"
                  onClick={() => handleQuickAdd(v)}
                >
                  {v}
                </Button>
              ))}
            </div>
            <Button
              className="text-white bg-brand-500 font-semibold hover:bg-white hover:text-brand-500 hover:border-brand-500 border"
              disabled={!amount || amount <= 0 || paddle.length === 0}
              onClick={placeBid}
            >
              المزايدة الان
            </Button>
            <CreateModal
              isOpen={showNote}
              setIsOpen={setShowNote}
              trigger={
                <Button variant={"ghost"} className="text-lg  text-yellow-600">
                  ملاحظة
                </Button>
              }
            >
              <div dir="rtl" className="w-full max-w-md">
                <div className="flex items-center justify-between mb-3">
                  <h3 className="text-lg font-bold text-gray-900">
                    قواعد المزايدة
                  </h3>
                  <span className="text-xs font-semibold text-amber-700 bg-amber-50 border border-amber-100 px-2 py-1 rounded-full">
                    يتم تطبيقها حسب آخر سعر
                  </span>
                </div>

                <div className="space-y-2">
                  <div className="rounded-xl border border-success-100 bg-success-50/60 p-3">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-sm font-semibold text-gray-800">
                        من 0 إلى 10,000
                      </span>
                      <span className="text-sm font-bold text-success-700 bg-white/70 border border-success-100 px-2 py-1 rounded-lg">
                        أقل زيادة 500
                      </span>
                    </div>
                  </div>

                  <div className="rounded-xl border border-success-100 bg-gin/60 p-3">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-sm font-semibold text-gray-800">
                        من 10,000 إلى 100,000
                      </span>
                      <span className="text-sm font-bold text-pine-green bg-white/70 border border-success-100 px-2 py-1 rounded-lg">
                        أقل زيادة 1,000
                      </span>
                    </div>
                  </div>

                  <div className="rounded-xl border border-rose-100 bg-rose-50/60 p-3">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-sm font-semibold text-gray-800">
                        من 100,000 إلى 1,000,000
                      </span>
                      <span className="text-sm font-bold text-rose-700 bg-white/70 border border-rose-100 px-2 py-1 rounded-lg">
                        أقل زيادة 5,000
                      </span>
                    </div>
                  </div>

                  <div className="rounded-xl border border-gray-200 bg-white p-3">
                    <div className="text-sm font-semibold text-gray-800">
                      زيادات سريعة متاحة
                    </div>
                    <div className="mt-2 flex flex-wrap gap-2">
                      <span className="text-sm font-bold text-gray-700 bg-gray-100 px-2 py-1 rounded-lg">
                        10,000
                      </span>
                      <span className="text-sm font-bold text-gray-700 bg-gray-100 px-2 py-1 rounded-lg">
                        20,000
                      </span>
                    </div>
                  </div>
                </div>
              </div>
            </CreateModal>
          </div>
        </div>
        <div className="flex flex-col items-center space-y-1 w-full sm:w-auto">
          <Button className="mb-3 text-brand-500 bg-white font-semibold border border-brand-500 hover:bg-brand-500 hover:text-white">
            عرض تفاصيل الخيل
          </Button>
          <Label className="text-base font-semibold text-red-700 whitespace-nowrap">
            الوقت المتبقي :
          </Label>
          <span className="text-3xl font-extrabold text-[#442518] tabular-nums">
            {timer}
          </span>
        </div>
      </CardContent>
    </Card>
  );
};

export default CurrentAuctionCard;
