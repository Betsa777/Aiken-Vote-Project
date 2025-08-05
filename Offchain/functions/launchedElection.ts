import { mConStr0, UTxO } from "@meshsdk/common/dist";
import { assets, createCollateral, getTxBuilder, owner_wallet, scriptAddr, scriptCbor } from "./common";
/**
 * @notice Cette fonction permet de lancer l'election
 * @param periodL Periode de validité de l'election
 * @param amountL Amount a envoyer au compte du candidat lorsqu'on vote pour lui
 * @param createdUtxo Utxo recupéré lors de la dernière interaction
 */
export async function launchedElection(periodL: bigint, amountL: bigint, createdUtxo: UTxO) {

    const utxos = await owner_wallet.getUtxos()
    await createCollateral()
    const collateral = await owner_wallet.getCollateral()
    console.log("collateral is", { collateral }, collateral.length)
    const collateralInput = collateral[0].input;
    const collateralOutput = collateral[0].output;
    const txBuilder = await getTxBuilder()
    const participants = new Array(0)
    //Periode de validité de l'election
    const period = periodL
    const amount = amountL
    //idElection -> addresse de ceux qui ont votés
    const votants = new Array(0)
    const launched = 1n
    if (!owner_wallet.addresses.baseAddressBech32) throw new Error("address")
    //Transaction a soumettre sur la blockchain
    const tx = await txBuilder
        .spendingPlutusScript("V3")
        .txIn(
            createdUtxo.input.txHash,
            createdUtxo.input.outputIndex,
            createdUtxo.output.amount,
            scriptAddr

        )
        .txInScript(scriptCbor)
        .txOut(scriptAddr, assets)
        .txInCollateral(
            collateralInput.txHash,
            collateralInput.outputIndex,
            collateralOutput.amount,
            collateralOutput.address
        )
        .spendingReferenceTxInInlineDatumPresent()
        .txOutInlineDatumValue(mConStr0([participants, period, amount, votants, launched]))
        .txInRedeemerValue(mConStr0([periodL, amountL]))
        .changeAddress(owner_wallet.addresses.baseAddressBech32)
        .selectUtxosFrom(utxos)
        .complete()
    const txSigned = await owner_wallet.signTx(tx)
    try {
        const txHash = await owner_wallet.submitTx(txSigned)
        console.log({ txHash });
    } catch (error) {
        console.log(error)
    }


}