use aiken/collection/list
use cardano/address.{VerificationKey}
use cardano/assets
use cardano/transaction.{InlineDatum, OutputReference, Transaction}
use types.{Actions, Add, ElectionDatum, Launched, Vote}

pub fn election_exist(elections: List<ByteArray>, election: ByteArray) -> Bool {
  list.any(elections, fn(el) { el == election })
}

//Validateur pour la gestion de l'election
validator voteT {
  spend(
    datum: Option<ElectionDatum>,
    redeemer: Actions,
    oref: OutputReference,
    tx: Transaction,
  ) {
    let Transaction { inputs, outputs, extra_signatories, .. } = tx
    trace tx
    expect Some(_d) = datum
    //expect Some(_d) = datum
    when redeemer is {
      Add { address } -> {
        expect Some(input) =
          list.find(inputs, fn(input) { input.output_reference == oref })
        let scriptHash = input.output.address.payment_credential
        expect Some(output) =
          list.find(
            outputs,
            fn(output) { output.address.payment_credential == scriptHash },
          )
        //Verifier que l'election existe bien
        //Il faut verifier que le bon datum est stocké on-chain
        expect InlineDatum(inputDatum) = input.output.datum
        expect ElectionDatum { participants, launched, period, .. } = inputDatum
        let periodL = period
        //Je m'assure que l'election a été lancée
        expect launched == 1
        //Je m'assure que le participant n'etait pas dejà dans l'election
        expect None =
          when
            list.find(participants, fn(participant) { participant == address })
          is {
            Some(participant) -> {
              trace participant
              Some(participant)
            }
            None -> None
          }
        //Il faut s'assurer qu'un participant a été ajouté et qu'il n'existait pas encore
        //Il faut s'assurer qu'il est dans le nouveau datum(output.datum)
        expect InlineDatum(ouputDatum) = output.datum
        expect ElectionDatum { participants, period, .. } = ouputDatum
        //Je m'assure qu'en sortie le nouveau participant a été ajouté à l'election
        and {
          period == periodL,
          list.any(participants, fn(participant) { participant == address }),
        }
      }

      //Create a election once
      Launched { periodL, amountL } -> {
        expect Some(input) =
          list.find(inputs, fn(input) { input.output_reference == oref })
        //Hash du script
        let scriptHash = input.output.address.payment_credential

        expect Some(output) =
          list.find(
            outputs,
            fn(output) { output.address.payment_credential == scriptHash },
          )
        //Je recupère le datum de l'UTXO en input
        // expect InlineDatum(inputDatum) = input.output.datum
        // expect n: ElectionDatum = inputDatum
        // trace n
        //Je m'assure que l'election n'avait pas deja été lancée
        // expect n.launched == 0
        // expect Some(result) =
        //Je dois m'assurer que l'election a été ajouté en output
        expect InlineDatum(ouputDatum) = output.datum
        expect ElectionDatum { launched, period, amount, .. } = ouputDatum
        trace ouputDatum
        and {
          launched == 1,
          periodL == period,
          amountL == amount,
          amount > 0,
          period > 0,
        }
      }
      //addresse du participant qu'on vote et du votant
      //Voter veut dire envoyer amount ADA vers l'adresse du participant
      //pPubKeyHash  -> pubKeyHash du candidat
      //vPubKeyHash  -> pubKeyHash du votant
      Vote { addressP, addressV, pPubKeyHash, vPubKeyHash } -> {
        //s'assurer que le votant n'a pas encore voté a cette election
        //S'assurer que c'est le votant qui signe la transaction
        expect Some(input) =
          list.find(inputs, fn(input) { input.output_reference == oref })
        expect InlineDatum(datum) = input.output.datum
        expect ElectionDatum { votants, participants, launched, amount, .. } =
          datum
        // //Je m'assure que l'election a été lancée
        expect launched == 1
        // //Je m'assure que le votant n'avait pas dejà voté dans cette election
        let vResult =
          when list.find(votants, fn(vt) { vt == addressV }) is {
            Some(_) -> 1
            None -> 0
          }
        expect vResult == 0
        // //Je m'assure que le participant existe a l'election
        let pResult =
          when list.find(participants, fn(p) { p == addressP }) is {
            Some(_) -> 1
            None -> 0
          }
        expect pResult == 1
        //Je m'assure que le participant a recu les fonds de votes
        let outputResult =
          when
            list.find(
              outputs,
              fn(output) {
                //Je m'assure que le montant a été envoyé à l'adresse du participant
                output.address.payment_credential == VerificationKey(
                  pPubKeyHash,
                ) && output.value == assets.from_lovelace(amount)
              },
            )
          is {
            Some(_) -> 1
            None -> 0
          }
        expect outputResult == 1
        list.has(extra_signatories, vPubKeyHash)
      }
    }
  }

  else(_) {
    fail
  }
}
