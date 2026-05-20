import { describe, it, expect, vi, beforeEach } from "vitest";
import { clubsRepository } from "@/data/clubs-repository";
import type { PadelClub } from "@/domain/club";

const serviceMocks = vi.hoisted(() => ({
  getClubs: vi.fn(),
  getClubById: vi.fn(),
  getClubBySlug: vi.fn(),
  createClub: vi.fn(),
}));

vi.mock("@/services/clubsService", () => serviceMocks);

beforeEach(() => {
  vi.clearAllMocks();
});

function makeClub(overrides: Partial<PadelClub> = {}): PadelClub {
  return {
    id: "club-test-1",
    slug: "club-test-1",
    name: "מועדון טסט",
    city: "תל אביב",
    address: "רחוב הבדיקה 1",
    lat: 32.07,
    lng: 34.78,
    operator: "Test Operator",
    images: [],
    openingHours: {
      sun: { open: "08:00", close: "22:00" },
      mon: { open: "08:00", close: "22:00" },
      tue: { open: "08:00", close: "22:00" },
      wed: { open: "08:00", close: "22:00" },
      thu: { open: "08:00", close: "22:00" },
      fri: { open: "08:00", close: "16:00" },
      sat: { open: "09:00", close: "22:00" },
    },
    phone: "00-0000000",
    bookingUrl: "https://example.com",
    courtCount: 4,
    shortDescription: "",
    ...overrides,
  };
}

describe("clubsRepository", () => {
  it("loads clubs through the Supabase service", async () => {
    const clubs = [makeClub()];
    serviceMocks.getClubs.mockResolvedValue(clubs);

    const list = await clubsRepository.listClubs();

    expect(serviceMocks.getClubs).toHaveBeenCalledOnce();
    expect(list).toEqual(clubs);
  });

  it("looks up clubs by id through the Supabase service", async () => {
    const club = makeClub({ id: "club-lookup" });
    serviceMocks.getClubById.mockResolvedValue(club);

    const found = await clubsRepository.getClubById("club-lookup");

    expect(serviceMocks.getClubById).toHaveBeenCalledWith("club-lookup");
    expect(found).toEqual(club);
  });

  it("looks up clubs by slug through the Supabase service", async () => {
    const club = makeClub({ slug: "club-slug" });
    serviceMocks.getClubBySlug.mockResolvedValue(club);

    const found = await clubsRepository.getClubBySlug("club-slug");

    expect(serviceMocks.getClubBySlug).toHaveBeenCalledWith("club-slug");
    expect(found).toEqual(club);
  });

  it("creates clubs through the Supabase service", async () => {
    const club = makeClub({ id: "created-club" });
    serviceMocks.createClub.mockResolvedValue(club);

    const saved = await clubsRepository.addClub(club);

    expect(serviceMocks.createClub).toHaveBeenCalledWith(club);
    expect(saved).toEqual(club);
  });
});
