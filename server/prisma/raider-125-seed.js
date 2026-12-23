import { PrismaClient } from "@prisma/client";
import dotenv from "dotenv";

dotenv.config();

const prisma = new PrismaClient();

const variants = [
    {
        name: "Drum",
        maxTorque: "11.2 Nm @ 6000 rpm",
        frontBrake: "130 mm Drum",
        rearBrake: "130 mm Drum",
        abs: "Synchronized Braking Technology (SBT)",
        kerbWeight: "124 kg",
        frontTyre: "80/100-17 Tubeless",
        rearTyre: "100/90-17 Tubeless"
    },
    {
        name: "Single Seat",
        maxTorque: "11.2 Nm @ 6000 rpm",
        frontBrake: "240 mm Disc",
        rearBrake: "130 mm Drum",
        abs: "Synchronized Braking Technology (SBT)",
        kerbWeight: "124 kg",
        frontTyre: "80/100-17 Tubeless",
        rearTyre: "100/90-17 Tubeless"
    },
    {
        name: "Split Seat",
        maxTorque: "11.75 Nm @ 6000 rpm",
        frontBrake: "240 mm Disc",
        rearBrake: "130 mm Drum",
        abs: "Synchronized Braking Technology (SBT)",
        kerbWeight: "123 kg",
        frontTyre: "80/100-17 Tubeless",
        rearTyre: "100/90-17 Tubeless"
    },
    {
        name: "iGO",
        maxTorque: "11.75 Nm @ 6000 rpm",
        frontBrake: "240 mm Disc",
        rearBrake: "130 mm Drum",
        abs: "Synchronized Braking Technology (SBT)",
        kerbWeight: "123 kg",
        frontTyre: "80/100-17 Tubeless",
        rearTyre: "100/90-17 Tubeless"
    },
    {
        name: "SSE (Super Squad Edition)",
        maxTorque: "11.75 Nm @ 6000 rpm",
        frontBrake: "240 mm Disc",
        rearBrake: "130 mm Drum",
        abs: "Synchronized Braking Technology (SBT)",
        kerbWeight: "123 kg",
        frontTyre: "80/100-17 Tubeless",
        rearTyre: "100/90-17 Tubeless"
    },
    {
        name: "SXC Dual Disc",
        maxTorque: "11.75 Nm @ 6000 rpm",
        frontBrake: "240 mm Disc with ABS",
        rearBrake: "200 mm Disc with ABS",
        abs: "ABS",
        kerbWeight: "125 kg",
        frontTyre: "90/90-17 Tubeless",
        rearTyre: "110/80-17 Tubeless"
    },
    {
        name: "TFT Dual Disc",
        maxTorque: "11.75 Nm @ 6000 rpm",
        frontBrake: "240 mm Disc with ABS",
        rearBrake: "200 mm Disc with ABS",
        abs: "ABS",
        kerbWeight: "125 kg",
        frontTyre: "90/90-17 Tubeless",
        rearTyre: "110/80-17 Tubeless"
    }
];

const commonSpecifications = {
    engineCapacity: "124.8 cc",
    engineType: "Air & Oil Cooled Single Cylinder, SI",
    numberOfCylinders: 1,
    maxPower: "8.37 kW (11.38 PS) @ 7500 rpm",
    coolingSystem: "Air & Oil Cooled",
    transmissionType: "5-Speed",
    gearbox: "1-N-2-3-4-5",
    fuelType: "Petrol",
    fuelTank: "10 L",
    frontSuspension: "Telescopic",
    rearSuspension: "Monoshock, 5-Step Adjustable, Gas Charged",
    length: "2070 mm",
    width: "785 mm",
    height: "1028 mm",
    wheelbase: "1326 mm",
    groundClearance: "180 mm",
    seatHeight: "780 mm"
};

async function main() {
    const vehicle = await prisma.vehicle.findFirst({
        where: {
            model: "Raider 125",
            category: "bike",
            brand: {
                name: { contains: "TVS" }
            }
        }
    });

    if (!vehicle) {
        throw new Error("TVS Raider 125 not found!");
    }

    console.log("TVS Raider Vehicle ID:", vehicle.id);

    let added = 0;
    let updated = 0;

    for (const item of variants) {
        let variant = await prisma.vehicleVariant.findFirst({
            where: {
                vehicleId: vehicle.id,
                name: item.name
            }
        });

        if (variant) {
            variant = await prisma.vehicleVariant.update({
                where: { id: variant.id },
                data: {
                    description: "Official TVS Raider 125 variant"
                }
            });
            updated++;
        } else {
            variant = await prisma.vehicleVariant.create({
                data: {
                    vehicleId: vehicle.id,
                    name: item.name,
                    description: "Official TVS Raider 125 variant"
                }
            });
            added++;
        }

        const { name, ...variantSpecifications } = item;

        const specifications = {
            ...commonSpecifications,
            ...variantSpecifications
        };
        
        await prisma.vehicleVariantSpecification.upsert({
            where: { variantId: variant.id },
            update: specifications,
            create: {
                variantId: variant.id,
                ...specifications
            }
        });
    }

    console.log("========== TVS RAIDER 125 IMPORT ==========");
    console.log("Total variants:", variants.length);
    console.log("Added:", added);
    console.log("Updated:", updated);
    console.log("Specifications saved successfully!");
}

main()
    .catch(console.error)
    .finally(async () => {
        await prisma.$disconnect();
    });