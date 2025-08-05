import { mConStr0 } from "@meshsdk/core";
import "dotenv/config"
import { assets, createCollateral, getTxBuilder, getUtxosAtScript, owner_wallet, scriptAddr } from "./functions/common";
import { addCandidat } from "./functions/addCandidat";
import { launchedElection } from "./functions/launchedElection";
import { createFirstUtxo } from "./functions/createFirstUtxo";
import { vote } from "./functions/vote";


async function main() {
    //Decommentez les lignes que vous souhaitez pour l'interaction puis recommentez les
    //Si vous n'avez pas de collateral decommentez la ligne await createCollateral()

    const utxo = await getUtxosAtScript()
    const amount = 5_000_000n
    //await createFirstUtxo()
    //await launchedElection(BigInt(new Date().getTime() + new Date().getTime()), amount, utxo)
    //await addCandidat(utxo)
    //await vote(utxo)
    //  await createCollateral()

}


main()