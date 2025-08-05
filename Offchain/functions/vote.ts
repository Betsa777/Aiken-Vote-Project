
// import BrowserWallet
//Logique principale pour signer voter a partir d'un compte eternl
import {
    deserializeAddress,
    deserializeDatum,
    mConStr0,
    mConStr2,
    UTxO,

} from "@meshsdk/core";
import { deserializeVoteDatum, getDesarializeDatum, getPrecedentDatum, getTxBuilder, owner_wallet, scriptAddr, scriptCbor } from "./common";

export async function vote(utxo: UTxO) {


    const datum = await getPrecedentDatum(utxo);
    let { participants, period, amount, votants, launched } =
        deserializeVoteDatum(datum);
    console.log({ participants, period, amount, votants, launched });
    console.log({ participants });
    console.log({ votants });




    const txBuilder = await getTxBuilder();

    const candidateAmount = [
        {
            unit: "lovelace",
            quantity: `${Number(amount)}`,
        },
    ];

    const utxos = await owner_wallet.getUtxos();
    let collateral = await owner_wallet.getCollateral();

    console.log({ collateral });
    let collateralGot = collateral[0];
    let collateralInput = collateralGot.input;
    let collateralOutput = collateralGot.output;

    console.log({ utxo });
    if (!owner_wallet.addresses.baseAddressBech32) throw new Error("owner wallet")
    const { pubKeyHash: votantPubKeyHash } = deserializeAddress(
        owner_wallet.addresses.baseAddressBech32
    );

    const { pubKeyHash: candidatPubKeyHash } = deserializeAddress(
        participants[0]
    );
    console.log({ votantPubKeyHash });
    console.log({ candidatPubKeyHash });
    votants.push(owner_wallet.addresses.baseAddressBech32)
    console.log({ votants })
    const tx = await txBuilder
        .spendingPlutusScriptV3()
        .txIn(
            utxo.input.txHash,
            utxo.input.outputIndex,
            utxo.output.amount,
            scriptAddr
        )
        .txInScript(scriptCbor)
        .spendingReferenceTxInInlineDatumPresent()
        .txOut(scriptAddr, utxo.output.amount)
        .txOut(participants[0], candidateAmount)
        .txInCollateral(
            collateralInput.txHash,
            collateralInput.outputIndex,
            collateralOutput.amount,
            collateralOutput.address
        )
        .txInRedeemerValue(
            mConStr2([
                participants[0],
                owner_wallet.addresses.baseAddressBech32,
                candidatPubKeyHash, votantPubKeyHash])
        )
        .txOutInlineDatumValue(
            mConStr0([participants, period, amount, votants, launched])
        )
        .requiredSignerHash(votantPubKeyHash)
        .changeAddress(owner_wallet.addresses.baseAddressBech32)
        .selectUtxosFrom(utxos)
        .complete();

    try {
        const txSigned = await owner_wallet.signTx(tx);
        const txHash = await owner_wallet.submitTx(txSigned);
        console.log({ txHash });

        // ...
    } catch (err) {
        console.error(err);

    }
}
